import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import { Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType, BorderStyle } from "docx";
import { MAX_DOCX_BYTES } from "./commercials";
import { formatINR } from "./quote-data";
import type { ProposalDocument } from "./proposal-schema";
import { inspectUniversalTemplate, type ExtractedTemplateStructure } from "./universal-template";

export const DOCX_PLACEHOLDERS = [
  "COMPANY_NAME", "CLIENT_NAME", "PROJECT_TITLE", "PROPOSAL_REF", "DATE",
  "EXECUTIVE_SUMMARY", "TECHNICAL_SOLUTION", "IMPLEMENTATION_ROADMAP",
  "BOQ_TABLE", "SUBTOTAL", "GST_AMOUNT", "GRAND_TOTAL", "ASSUMPTIONS", "EXCLUSIONS",
] as const;

export const REQUIRED_DOCX_PLACEHOLDERS = DOCX_PLACEHOLDERS;

export type DocxPlaceholder = (typeof DOCX_PLACEHOLDERS)[number];
export type DocxTemplateInfo = {
  file: File;
  fileName: string;
  placeholders: DocxPlaceholder[];
  unsupportedPlaceholders: string[];
  missingPlaceholders: DocxPlaceholder[];
  detectedAt: string;
  extracted?: ExtractedTemplateStructure | undefined;
};

export function analyzeDocxPlaceholders(xml: string): { placeholders: DocxPlaceholder[]; unsupportedPlaceholders: string[] } {
  const plain = xml.replace(/<[^>]+>/g, " ");
  const tags = [...new Set([...plain.matchAll(/{{\s*([A-Z0-9_]+)\s*}}/g)].map((m) => m[1] ?? "").filter(Boolean))];
  return {
    placeholders: tags.filter((t): t is DocxPlaceholder => (DOCX_PLACEHOLDERS as readonly string[]).includes(t)),
    unsupportedPlaceholders: tags.filter((t) => !(DOCX_PLACEHOLDERS as readonly string[]).includes(t)),
  };
}

export async function inspectDocxTemplate(file: File): Promise<DocxTemplateInfo> {
  if (file.size > MAX_DOCX_BYTES * 2) throw new Error("Template file must be under 16MB.");
  const info = await inspectUniversalTemplate(file);
  const matched = info.detectedTags.filter((t): t is DocxPlaceholder => (DOCX_PLACEHOLDERS as readonly string[]).includes(t));
  return {
    file,
    fileName: file.name,
    placeholders: matched,
    unsupportedPlaceholders: [],
    missingPlaceholders: [],
    detectedAt: info.detectedAt,
    extracted: info.extracted,
  };
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function mergeTemplateName(
  info: DocxTemplateInfo | null | string,
  meta?: { proposalRef?: string; projectTitle?: string }
): string {
  const rawName =
    meta?.proposalRef ||
    meta?.projectTitle ||
    (typeof info === "string" ? info : info?.fileName) ||
    "QuoteAI-Proposal";
  const clean = rawName.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9._-]+/g, "_");
  return `${clean}.docx`;
}

export function buildEnterpriseDocxData(document: ProposalDocument): Record<DocxPlaceholder, string> {
  return {
    COMPANY_NAME: document.meta.companyName,
    CLIENT_NAME: document.meta.clientName || "Valued Client",
    PROJECT_TITLE: document.meta.projectTitle,
    PROPOSAL_REF: document.meta.proposalRef,
    DATE: document.meta.date,
    EXECUTIVE_SUMMARY: [document.executiveSummary.projectOverview, ...document.executiveSummary.businessObjectives].join("\n• "),
    TECHNICAL_SOLUTION: [document.technicalSolution.networkArchitecture, document.technicalSolution.securityDesign, document.technicalSolution.integrationPlan].join("\n\n"),
    IMPLEMENTATION_ROADMAP: document.implementationRoadmap.map((p) => `${p.phase} (${p.duration}): ${p.deliverables}`).join("\n"),
    BOQ_TABLE: document.commercials.items.map((it, i) => `${i + 1}. ${it.description} | Qty: ${it.quantity} | Rate: ${formatINR(it.unitPrice)} | Total: ${formatINR(it.total)}`).join("\n"),
    SUBTOTAL: formatINR(document.commercials.subtotal),
    GST_AMOUNT: formatINR(document.commercials.taxAmount),
    GRAND_TOTAL: formatINR(document.commercials.grandTotal),
    ASSUMPTIONS: document.assumptions.join("\n• "),
    EXCLUSIONS: document.exclusions.join("\n• "),
  };
}

export async function createBrandedStarterDocx(): Promise<Blob> {
  const border = { style: BorderStyle.SINGLE, size: 6, color: "D7DEE8" };
  const borders = { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border };
  const cell = (text: string, bold = false) => new TableCell({ children: [new Paragraph({ children: [new TextRun({ text, bold })] })] });
  const doc = new Document({
    creator: "QuoteAI",
    title: "Enterprise Proposal Template",
    sections: [{
      children: [
        new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: "{{COMPANY_NAME}} — ENTERPRISE PROPOSAL", bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: "Project: {{PROJECT_TITLE}} | Client: {{CLIENT_NAME}} | Ref: {{PROPOSAL_REF}} | Date: {{DATE}}" })] }),
        new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: "1. Executive Summary", bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: "{{EXECUTIVE_SUMMARY}}" })] }),
        new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: "2. Technical Solution", bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: "{{TECHNICAL_SOLUTION}}" })] }),
        new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: "3. Implementation Roadmap", bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: "{{IMPLEMENTATION_ROADMAP}}" })] }),
        new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: "4. Commercial Bill of Materials", bold: true })] }),
        new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders, rows: [new TableRow({ children: [cell("{{BOQ_TABLE}}", true)] })] }),
        new Paragraph({ children: [new TextRun({ text: "Subtotal: {{SUBTOTAL}} | GST: {{GST_AMOUNT}} | Grand Total: {{GRAND_TOTAL}}", bold: true })] }),
        new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: "5. Assumptions & Exclusions", bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: "Assumptions:\n{{ASSUMPTIONS}}\n\nExclusions:\n{{EXCLUSIONS}}" })] }),
      ],
    }],
  });
  return Packer.toBlob(doc);
}

export const createStarterProposalDocx = createBrandedStarterDocx;

export async function renderEnterpriseDocx(
  fileOrDoc: File | null | ProposalDocument,
  maybeDoc?: ProposalDocument
): Promise<Blob> {
  const isDocObject = fileOrDoc !== null && typeof fileOrDoc === "object" && !(fileOrDoc instanceof File);
  const customFile = fileOrDoc instanceof File ? fileOrDoc : null;
  const document = (isDocObject ? fileOrDoc : maybeDoc)!;
  const data = buildEnterpriseDocxData(document);

  if (customFile && /\.docx$/i.test(customFile.name)) {
    try {
      const zip = new PizZip(await customFile.arrayBuffer());
      const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true, delimiters: { start: "{{", end: "}}" }, nullGetter: () => "" });
      doc.render(data);
      return (doc.getZip() as PizZip).generate({ type: "blob", compression: "DEFLATE" });
    } catch {
      // Fall through to branded DOCX generation if plain DOCX has no merge tags
    }
  }

  const starter = new File([await createBrandedStarterDocx()], "starter.docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  const zip = new PizZip(await starter.arrayBuffer());
  const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true, delimiters: { start: "{{", end: "}}" }, nullGetter: () => "" });
  doc.render(data);
  return (doc.getZip() as PizZip).generate({ type: "blob", compression: "DEFLATE" });
}

export const exportProposalDocx = (document: ProposalDocument, customFile?: File | null) =>
  customFile ? renderEnterpriseDocx(customFile, document) : renderEnterpriseDocx(document);


