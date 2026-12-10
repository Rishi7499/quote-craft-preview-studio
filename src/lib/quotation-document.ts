import { arithmeticIsValid, computeCommercials } from "./commercials";
import type { LineItem } from "./quote-data";
import { quotationDocumentSchema, type QuotationDocument } from "./quotation-schema";

export const INVALID_QUOTATION_ERROR = "Cannot generate PDF: No valid BOQ items found. Please upload a valid IT BOQ file.";

export function buildQuotationDocument(meta: { companyName: string; clientName: string; quotationNo: string; date: string }, items: LineItem[], taxRate = 0.18): QuotationDocument | null {
  if (!items.length) return null;
  const commercials = computeCommercials(items, "IGST", taxRate);
  const document = {
    meta: {
      companyName: meta.companyName.trim() || "KG Technosystems LLP",
      clientName: meta.clientName.trim() || "Client name not confirmed",
      quotationNo: meta.quotationNo.trim() || "DRAFT",
      date: toIsoDate(meta.date),
      validityDays: 30,
    },
    commercials,
  };
  if (!arithmeticIsValid(commercials)) throw new Error("Quotation arithmetic validation failed.");
  return quotationDocumentSchema.parse(document);
}

export function canExportQuotation(document: QuotationDocument | null): document is QuotationDocument {
  return Boolean(document && document.commercials.items.length && arithmeticIsValid(document.commercials));
}

function toIsoDate(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString().slice(0, 10) : parsed.toISOString().slice(0, 10);
}
