import * as XLSX from "xlsx";
import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";
import { Document, Paragraph, Packer, Table, TableCell, TableRow, TextRun, HeadingLevel, BorderStyle, WidthType } from "docx";
import { formatINR } from "./quote-data";
import type { QuotationDocument } from "./quotation-schema";

export type UniversalTemplateKind = "docx" | "xlsx" | "pdf";

export type ExtractedSectionBlock = {
  heading: string;
  paragraphs: string[];
  isCommercialSection?: boolean;
};

export type ExtractedTemplateStructure = {
  detectedCompanyName?: string | undefined;
  detectedTitle?: string | undefined;
  detectedSubtitle?: string | undefined;
  accentColor?: string | undefined;
  sections: ExtractedSectionBlock[];
  rawText: string;
  detectedSections: string[];
};

export type UniversalTemplateInfo = {
  file: File;
  fileName: string;
  kind: UniversalTemplateKind;
  detectedTags: string[];
  modeLabel: string;
  detectedAt: string;
  extracted?: ExtractedTemplateStructure | undefined;
};

function isCleanEnglishLine(text: string): boolean {
  if (text.length < 3 || text.length > 260) return false;
  if (/endstream|endobj|\d+\s+0\s+obj|flatedecode|\/filter|\/length|^stream$/i.test(text)) return false;
  const words = text.split(/\s+/).filter((w) => /^[A-Za-z0-9][A-Za-z0-9.,:;()&'"/%+-]*$/.test(w));
  const symbols = (text.match(/[^A-Za-z0-9\s.,:;()&'"/%+-]/g) ?? []).length;
  return words.length >= 2 && symbols <= Math.max(2, Math.floor(text.length * 0.08));
}

async function decompressFlate(bytes: Uint8Array): Promise<string> {
  if (typeof DecompressionStream === "undefined") return "";
  try {
    const ds = new DecompressionStream("deflate");
    const stream = new Blob([new Uint8Array(bytes)]).stream().pipeThrough(ds);
    return await new Response(stream).text();
  } catch {
    return "";
  }
}

async function extractPdfTextSmart(buffer: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(buffer);
  const latin = new TextDecoder("latin1").decode(bytes);
  const chunks: string[] = [];

  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;
  let count = 0;
  while ((match = streamRegex.exec(latin)) !== null && count < 40) {
    count += 1;
    const start = match.index + match[0].indexOf("\n") + 1;
    const end = match.index + match[0].lastIndexOf("endstream") - 1;
    if (end > start) {
      const inflated = await decompressFlate(bytes.slice(start, end));
      if (inflated) {
        // Group text inside BT ... ET blocks so sentences stay intact
        const btBlocks = inflated.matchAll(/BT([\s\S]*?)ET/g);
        for (const bt of btBlocks) {
          const inner = bt[1] ?? "";
          const parts: string[] = [];
          for (const m of inner.matchAll(/\(([^()\\]{1,200})\)/g)) {
            const clean = (m[1] ?? "").replace(/\\([()\\])/g, "$1").replace(/[^\x20-\x7E]/g, " ").trim();
            if (clean) parts.push(clean);
          }
          const joined = parts.join(" ").replace(/\s+/g, " ").trim();
          if (isCleanEnglishLine(joined)) chunks.push(joined);
        }
      }
    }
  }

  for (const m of latin.matchAll(/\(([^()\\]{4,220})\)/g)) {
    const clean = (m[1] ?? "").replace(/\\([()\\])/g, "$1").replace(/[^\x20-\x7E]/g, " ").replace(/\s+/g, " ").trim();
    if (isCleanEnglishLine(clean)) chunks.push(clean);
  }

  return [...new Set(chunks)].join("\n");
}

function isHeadingLine(line: string): boolean {
  if (line.length < 5 || line.length > 95) return false;
  // Matches "A. Event...", "1. Executive...", "B. Curated Menu...", "C. Kitchen...", "D. Hygiene...", or ALL CAPS headings
  if (/^([A-Z]\.|[0-9]{1,2}\.)\s+[A-Z]/.test(line)) return true;
  if (/^[A-Z0-9\s&/,()-]{8,75}$/.test(line) && /[A-Z]{4,}/.test(line)) return true;
  return false;
}

export function analyzeUnstructuredTemplateText(rawText: string, fileName: string): ExtractedTemplateStructure {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/{{[^}]+}}/g, "").trim())
    .filter((l) => isCleanEnglishLine(l) && !/^(page \d+|confidential)/i.test(l));

  const companyLine =
    lines.find((l) => /\b(llp|pvt|ltd|inc|corp|hospitality|technologies|systems|solutions|enterprises|group|catering)\b/i.test(l) && l.length <= 75) ??
    undefined;

  const titleLine =
    lines.find((l) => /proposal|quotation|catering|brief|infrastructure|services|solutions|event/i.test(l) && l !== companyLine && l.length <= 105) ??
    fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");

  const subtitleLine =
    lines.find((l) => /prepared|ref:|date:|lic\.|mumbai|bengaluru|delhi/i.test(l) && l !== companyLine && l !== titleLine && l.length <= 130) ??
    undefined;

  // Build ordered sections directly from the uploaded document's headings and paragraphs!
  const sections: ExtractedSectionBlock[] = [];
  let current: ExtractedSectionBlock | null = null;

  for (const line of lines) {
    if (line === companyLine || line === titleLine || line === subtitleLine) continue;
    if (isHeadingLine(line)) {
      if (current && (current.paragraphs.length > 0 || current.isCommercialSection)) {
        sections.push(current);
      }
      const isCommercial = /menu|commercial|boq|bill\s*of|pricing|investment|quotation|schedule|items/i.test(line);
      current = { heading: line, paragraphs: [], isCommercialSection: isCommercial };
    } else {
      if (!current) {
        current = { heading: "Document Overview & Brief", paragraphs: [] };
      }
      // Skip old template numeric table rows so new BOQ replaces them cleanly
      if (!/^\d{1,2}\s+/.test(line) && !/subtotal|grand total|net payable/i.test(line) && current.paragraphs.length < 8) {
        current.paragraphs.push(line);
      }
    }
  }
  if (current && (current.paragraphs.length > 0 || current.isCommercialSection)) {
    sections.push(current);
  }

  // Ensure at least one commercial section exists in the exact position where commercial/menu appeared (or middle)
  if (!sections.some((s) => s.isCommercialSection)) {
    const insertIdx = Math.min(1, sections.length);
    sections.splice(insertIdx, 0, {
      heading: "Commercial Schedule & Bill of Materials",
      paragraphs: [],
      isCommercialSection: true,
    });
  }

  const accentColor = /catering|hospitality|saffron|culinary|food|event/i.test(rawText + fileName) ? "#9A3412" : "#1E3A5F";

  return {
    detectedCompanyName: companyLine,
    detectedTitle: titleLine,
    detectedSubtitle: subtitleLine,
    accentColor,
    sections,
    rawText: lines.join("\n"),
    detectedSections: sections.map((s) => s.heading),
  };
}

export async function inspectUniversalTemplate(file: File): Promise<UniversalTemplateInfo> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!["docx", "xlsx", "xls", "pdf"].includes(ext)) {
    throw new Error("Supported template formats: Word (.docx), Excel (.xlsx, .xls), or PDF (.pdf).");
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error("Template file must be under 15MB.");
  }

  if (ext === "docx") {
    const buf = await file.arrayBuffer();
    const zip = new PizZip(buf);
    const xml = Object.keys(zip.files)
      .filter((name) => /^word\/(document|header\d+|footer\d+)\.xml$/.test(name))
      .map((name) => zip.file(name)?.asText() ?? "")
      .join("\n");
    const plain = xml.replace(/<\/w:p>/g, "\n").replace(/<[^>]+>/g, " ");
    const tags = [...new Set([...plain.matchAll(/{{\s*([A-Z0-9_]+)\s*}}/g)].map((m) => m[1] ?? "").filter(Boolean))];
    const extracted = analyzeUnstructuredTemplateText(plain, file.name);
    return {
      file,
      fileName: file.name,
      kind: "docx",
      detectedTags: tags,
      modeLabel: `AI extracted ${extracted.sections.length} custom sections from Word`,
      detectedAt: new Date().toISOString(),
      extracted,
    };
  }

  if (ext === "xlsx" || ext === "xls") {
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: "array" });
    const text = wb.SheetNames.map((n) => XLSX.utils.sheet_to_csv(wb.Sheets[n]!)).join("\n");
    const extracted = analyzeUnstructuredTemplateText(text, file.name);
    return {
      file,
      fileName: file.name,
      kind: "xlsx",
      detectedTags: [],
      modeLabel: `AI extracted ${extracted.sections.length} custom sections from Excel`,
      detectedAt: new Date().toISOString(),
      extracted,
    };
  }

  const buf = await file.arrayBuffer();
  const rawText = await extractPdfTextSmart(buf);
  const extracted = analyzeUnstructuredTemplateText(rawText, file.name);
  return {
    file,
    fileName: file.name,
    kind: "pdf",
    detectedTags: extracted.detectedSections,
    modeLabel: `AI extracted ${extracted.sections.length} custom sections from PDF`,
    detectedAt: new Date().toISOString(),
    extracted,
  };
}

export async function exportWithExcelTemplate(
  file: File,
  items: Array<{ description: string; qty: number; unitPrice: number }>,
  meta: { companyName: string; clientName: string; refNo: string; date: string },
  taxRate = 0.18
): Promise<Blob> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const sheetName = wb.SheetNames[0] ?? "Quotation";
  const ws = wb.Sheets[sheetName];

  const rows: (string | number)[][] = [
    [],
    ["Company", meta.companyName, "", "Ref No", meta.refNo],
    ["Client", meta.clientName || "Valued Client", "", "Date", meta.date],
    [],
    ["Sr.", "Description", "Quantity", "Unit Rate (INR)", "Amount (INR)"],
  ];

  let subtotal = 0;
  items.forEach((it, idx) => {
    const amt = Math.round(it.qty * it.unitPrice);
    subtotal += amt;
    rows.push([idx + 1, it.description, it.qty, it.unitPrice, amt]);
  });
  const gst = Math.round(subtotal * taxRate);
  const grandTotal = subtotal + gst;
  rows.push([], ["", "", "", "Subtotal", subtotal], ["", "", "", `GST (${Math.round(taxRate * 100)}%)`, gst], ["", "", "", "Grand Total", grandTotal]);

  if (ws) {
    XLSX.utils.sheet_add_aoa(ws, rows, { origin: -1 });
  } else {
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), "QuoteAI_Output");
  }

  const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  return new Blob([out], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

export async function fillFlexibleQuotationDocx(file: File, quotation: QuotationDocument): Promise<Blob> {
  const buf = await file.arrayBuffer();
  const zip = new PizZip(buf);
  const data: Record<string, string> = {
    COMPANY_NAME: quotation.meta.companyName,
    CLIENT_NAME: quotation.meta.clientName || "Valued Client",
    QUOTATION_NO: quotation.meta.quotationNo,
    DATE: quotation.meta.date,
    ITEMS_TABLE: quotation.commercials.items
      .map((item, i) => `${i + 1}. ${item.description} | Qty: ${item.quantity} | Rate: ${formatINR(item.unitPrice)} | Total: ${formatINR(item.total)}`)
      .join("\n"),
    SUBTOTAL: formatINR(quotation.commercials.subtotal),
    GST_AMOUNT: formatINR(quotation.commercials.taxAmount),
    GRAND_TOTAL: formatINR(quotation.commercials.grandTotal),
  };

  try {
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      delimiters: { start: "{{", end: "}}" },
      nullGetter: () => "",
    });
    doc.render(data);
    return (doc.getZip() as PizZip).generate({ type: "blob", compression: "DEFLATE" });
  } catch {
    const border = { style: BorderStyle.SINGLE, size: 6, color: "D7DEE8" };
    const borders = { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border };
    const cell = (text: string, bold = false) => new TableCell({ children: [new Paragraph({ children: [new TextRun({ text, bold })] })] });
    const fallbackDoc = new Document({
      sections: [{
        children: [
          new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: `${quotation.meta.companyName} — QUOTATION`, bold: true })] }),
          new Paragraph({ children: [new TextRun({ text: `Quotation No: ${quotation.meta.quotationNo} | Date: ${quotation.meta.date} | Client: ${quotation.meta.clientName || "Valued Client"}` })] }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders,
            rows: [
              new TableRow({ children: [cell("#", true), cell("Description", true), cell("Qty", true), cell("Unit Rate", true), cell("Amount", true)] }),
              ...quotation.commercials.items.map((it, idx) =>
                new TableRow({ children: [cell(String(idx + 1)), cell(it.description), cell(String(it.quantity)), cell(formatINR(it.unitPrice)), cell(formatINR(it.total))] })
              ),
            ],
          }),
          new Paragraph({ children: [new TextRun({ text: `Subtotal: ${formatINR(quotation.commercials.subtotal)} | GST: ${formatINR(quotation.commercials.taxAmount)} | Grand Total: ${formatINR(quotation.commercials.grandTotal)}`, bold: true })] }),
        ],
      }],
    });
    return Packer.toBlob(fallbackDoc);
  }
}
