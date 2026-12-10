import { z } from "zod";
import { commercialsSchema, type ProposalCommercials } from "./proposal-schema";

const text = z.string().trim().min(1);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected an ISO date (YYYY-MM-DD)");

export const quotationMetaSchema = z.object({
  companyName: text,
  clientName: text,
  quotationNo: text,
  date: isoDate,
  validityDays: z.number().int().min(1).max(365),
}).strict();

export const quotationDocumentSchema = z.object({
  meta: quotationMetaSchema,
  commercials: commercialsSchema,
}).strict();

export type QuotationDocument = z.infer<typeof quotationDocumentSchema>;
export type QuotationCommercials = ProposalCommercials;
