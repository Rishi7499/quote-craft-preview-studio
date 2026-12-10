import { z } from "zod";

/** Money is stored as integer rupees after paise rounding. Rates are fractions (0.18 = 18%). */
const nonNegativeNumber = z.number().finite().nonnegative();
const positiveInt = z.number().int().positive();
const nonEmpty = z.string().trim().min(1);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected an ISO date (YYYY-MM-DD)");

export const proposalMetaSchema = z
  .object({
    clientName: nonEmpty,
    projectTitle: nonEmpty,
    proposalRef: nonEmpty,
    date: isoDate,
    validityDays: z.number().int().min(1).max(365),
    preparedBy: nonEmpty,
    companyName: nonEmpty.default("KG Technosystems LLP"),
  })
  .strict();

export const executiveSummarySchema = z
  .object({
    projectOverview: nonEmpty,
    businessObjectives: z.array(nonEmpty).min(1),
    expectedOutcomes: z.array(nonEmpty).min(1),
  })
  .strict();

export const hardwareDetailSchema = z
  .object({
    description: nonEmpty,
    modelNumber: z.string().trim().nullable(),
    quantity: positiveInt,
    role: nonEmpty,
    verifiedSpecifications: z.array(nonEmpty),
  })
  .strict();

export const technicalSolutionSchema = z
  .object({
    networkArchitecture: nonEmpty,
    hardwareDetails: z.array(hardwareDetailSchema),
    securityDesign: nonEmpty,
    integrationPlan: nonEmpty,
  })
  .strict();

export const implementationPhaseSchema = z
  .object({
    phase: nonEmpty,
    duration: nonEmpty,
    activities: z.array(nonEmpty).min(1),
    deliverables: nonEmpty,
  })
  .strict();

export const commercialItemSchema = z
  .object({
    description: nonEmpty,
    modelNumber: z.string().trim().nullable(),
    quantity: positiveInt,
    unit: nonEmpty,
    unitPrice: nonNegativeNumber,
    total: nonNegativeNumber,
    specifications: z.string().trim().nullable(),
  })
  .strict();

export const taxModeSchema = z.enum(["IGST", "CGST_SGST"]);

export const commercialsSchema = z
  .object({
    items: z.array(commercialItemSchema),
    subtotal: nonNegativeNumber,
    taxMode: taxModeSchema,
    taxRate: z.number().min(0).max(0.28),
    taxAmount: nonNegativeNumber,
    grandTotal: nonNegativeNumber,
  })
  .strict();

export const responseTimeSchema = z
  .object({
    priority: nonEmpty,
    response: nonEmpty,
    resolution: nonEmpty,
  })
  .strict();

export const escalationStepSchema = z
  .object({
    level: nonEmpty,
    owner: nonEmpty,
    trigger: nonEmpty,
  })
  .strict();

export const slaSchema = z
  .object({
    supportHours: nonEmpty,
    responseTimes: z.array(responseTimeSchema).min(1),
    escalationMatrix: z.array(escalationStepSchema).min(1),
    serviceAvailability: nonEmpty,
    exclusions: z.array(nonEmpty),
  })
  .strict();

export const reviewSummarySchema = z
  .object({
    matchedItemsCount: z.number().int().nonnegative(),
    totalItemsCount: z.number().int().nonnegative(),
    missingInfo: z.array(nonEmpty),
    warnings: z.array(nonEmpty),
    arithmeticValidated: z.boolean(),
  })
  .strict();

export const proposalDocumentSchema = z
  .object({
    meta: proposalMetaSchema,
    executiveSummary: executiveSummarySchema,
    technicalSolution: technicalSolutionSchema,
    implementationRoadmap: z.array(implementationPhaseSchema).min(1),
    commercials: commercialsSchema,
    sla: slaSchema,
    assumptions: z.array(nonEmpty),
    exclusions: z.array(nonEmpty),
    risks: z.array(nonEmpty),
    reviewSummary: reviewSummarySchema,
  })
  .strict();

export type ProposalDocument = z.infer<typeof proposalDocumentSchema>;
export type ProposalCommercials = z.infer<typeof commercialsSchema>;
export type CommercialItem = z.infer<typeof commercialItemSchema>;
export type TaxMode = z.infer<typeof taxModeSchema>;
export type HardwareDetail = z.infer<typeof hardwareDetailSchema>;
export type ImplementationPhase = z.infer<typeof implementationPhaseSchema>;

/** Narrative fields the model is allowed to author. Commercials are filled deterministically. */
export const aiNarrativeSchema = z
  .object({
    executiveSummary: executiveSummarySchema,
    technicalSolution: technicalSolutionSchema,
    implementationRoadmap: z.array(implementationPhaseSchema).min(1),
    sla: slaSchema,
    assumptions: z.array(nonEmpty),
    exclusions: z.array(nonEmpty),
    risks: z.array(nonEmpty),
    missingInfo: z.array(nonEmpty),
    warnings: z.array(nonEmpty),
  })
  .strict();

export type AiNarrative = z.infer<typeof aiNarrativeSchema>;

