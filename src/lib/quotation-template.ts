import { AlignmentType, BorderStyle, Document, Footer, Header, HeadingLevel, Paragraph, Packer, Table, TableCell, TableRow, TextRun, WidthType } from "docx";
import { MAX_DOCX_BYTES } from "./commercials";
import { formatINR } from "./quote-data";
import type { QuotationDocument } from "./quotation-schema";
import { fillFlexibleQuotationDocx, inspectUniversalTemplate } from "./universal-template";

export const QUOTATION_PLACEHOLDERS = ["COMPANY_NAME", "CLIENT_NAME", "QUOTATION_NO", "DATE", "ITEMS_TABLE", "SUBTOTAL", "GST_AMOUNT", "GRAND_TOTAL"] as const;
export type QuotationPlaceholder = (typeof QUOTATION_PLACEHOLDERS)[number];
export type QuotationTemplateInfo = { file: File; fileName: string; placeholders: QuotationPlaceholder[]; unsupportedPlaceholders: string[]; missingPlaceholders: QuotationPlaceholder[]; detectedAt: string };
export type QuotationDocxData = Record<QuotationPlaceholder, string>;

export function analyzeQuotationPlaceholders(xml: string): { placeholders: QuotationPlaceholder[]; unsupportedPlaceholders: string[] } {
  const plain = xml.replace(/<[^>]+>/g, " ");
  const tags = [...new Set([...plain.matchAll(/{{\s*([A-Z0-9_]+)\s*}}/g)].map((m) => m[1] ?? "").filter(Boolean))];
  return {
    placeholders: tags.filter((t): t is QuotationPlaceholder => (QUOTATION_PLACEHOLDERS as readonly string[]).includes(t)),
    unsupportedPlaceholders: tags.filter((t) => !(QUOTATION_PLACEHOLDERS as readonly string[]).includes(t)),
  };
}

export function quotationDocxData(document: QuotationDocument): QuotationDocxData {
  return {
    COMPANY_NAME: document.meta.companyName,
    CLIENT_NAME: document.meta.clientName,
    QUOTATION_NO: document.meta.quotationNo,
    DATE: document.meta.date,
    ITEMS_TABLE: document.commercials.items.map((item, index) => `${index + 1}. ${item.description} | Qty ${item.quantity} ${item.unit} | Unit ${formatINR(item.unitPrice)} | Amount ${formatINR(item.total)}`).join("\n"),
    SUBTOTAL: formatINR(document.commercials.subtotal),
    GST_AMOUNT: formatINR(document.commercials.taxAmount),
    GRAND_TOTAL: formatINR(document.commercials.grandTotal),
  };
}

export async function inspectQuotationTemplate(file: File): Promise<QuotationTemplateInfo> {
  if (file.size > MAX_DOCX_BYTES * 2) throw new Error("Template file must be under 16MB.");
  const info = await inspectUniversalTemplate(file);
  const matched = info.detectedTags.filter((tag): tag is QuotationPlaceholder => (QUOTATION_PLACEHOLDERS as readonly string[]).includes(tag));
  return {
    file,
    fileName: file.name,
    placeholders: matched,
    unsupportedPlaceholders: [],
    missingPlaceholders: [],
    detectedAt: info.detectedAt,
  };
}

export async function fillQuotationDocxTemplate(file: File, document: QuotationDocument): Promise<Blob> {
  return fillFlexibleQuotationDocx(file, document);
}

const border = { style: BorderStyle.SINGLE, size: 6, color: "D7DEE8" };
const borders = { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border };
export async function createQuotationStarterDocx(): Promise<Blob> {
  const header = new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "{{COMPANY_NAME}}", bold: true, color: "516071" })] })] });
  const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Thank you for your business", color: "516071" })] })] });
  const title = (text: string) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text, bold: true, color: "142238" })] });
  const body = (text: string) => new Paragraph({ children: [new TextRun({ text, color: "39475A" })] });
  const cell = (text: string, bold = false) => new TableCell({ children: [new Paragraph({ children: [new TextRun({ text, bold })] })] });
  const document = new Document({ creator: "QuoteAI", title: "Quotation Template", sections: [{ headers: { default: header }, footers: { default: footer }, children: [
    title("QUOTATION"), body("Company: {{COMPANY_NAME}}\nClient: {{CLIENT_NAME}}\nQuotation No: {{QUOTATION_NO}}\nDate: {{DATE}}"), title("Items"),
    new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders, rows: [new TableRow({ children: [cell("{{ITEMS_TABLE}}", true)] })] }),
    body("Subtotal: {{SUBTOTAL}}\nGST: {{GST_AMOUNT}}\nGrand Total: {{GRAND_TOTAL}}"), title("Professional closing"), body("We appreciate the opportunity to support {{CLIENT_NAME}}.\nAuthorised signatory: ____________________"),
  ] }] });
  return Packer.toBlob(document);
}

export function quotationTemplateErrors(): string[] { return []; }
