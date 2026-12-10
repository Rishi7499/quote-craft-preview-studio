import { arithmeticIsValid, computeCommercials } from "./commercials";
import type { ProposalMeta } from "./proposal-boilerplate";
import type { AiNarrative, ProposalDocument } from "./proposal-schema";
import { proposalDocumentSchema } from "./proposal-schema";
import type { LineItem } from "./quote-data";
import type { TaxSettings } from "./proposal-document";

export function buildProposalDocument(input: {
  meta: ProposalMeta;
  items: LineItem[];
  narrative: AiNarrative;
  tax: TaxSettings;
  matchedItemsCount?: number;
}): ProposalDocument {
  const commercials = computeCommercials(input.items, input.tax.taxMode, input.tax.taxRate);
  const warnings = [...input.narrative.warnings];
  const companyName = input.meta.companyName.trim() || "KG Technosystems LLP";
  const matchedItemsCount = input.items.filter((item) => input.narrative.technicalSolution.hardwareDetails.some((hardware) => hardware.description.trim().toLowerCase().includes(item.description.trim().toLowerCase()) || item.description.trim().toLowerCase().includes(hardware.description.trim().toLowerCase()))).length;
  if (!input.items.length) warnings.push("No commercial lines are available to total.");
  if (commercials.items.some((item) => item.unitPrice <= 0)) warnings.push("One or more BOQ lines have a zero unit price.");
  const document: ProposalDocument = {
    meta: {
      clientName: input.meta.clientName.trim() || "Valued Enterprise Client",
      projectTitle: input.meta.projectTitle.trim() || "Enterprise IT Infrastructure & Managed Services Proposal",
      proposalRef: input.meta.proposalRef.trim() || "DRAFT",
      date: toIsoDate(input.meta.date),
      validityDays: 30,
      preparedBy: input.meta.preparedBy.trim() || companyName,
      companyName,
    },
    executiveSummary: input.narrative.executiveSummary,
    technicalSolution: input.narrative.technicalSolution,
    implementationRoadmap: input.narrative.implementationRoadmap,
    commercials,
    sla: input.narrative.sla,
    assumptions: input.narrative.assumptions,
    exclusions: input.narrative.exclusions,
    risks: input.narrative.risks,
    reviewSummary: {
      matchedItemsCount: input.matchedItemsCount ?? matchedItemsCount,
      totalItemsCount: input.items.length,
      missingInfo: input.narrative.missingInfo,
      warnings: [...new Set(warnings)],
      arithmeticValidated: false,
    },
  };
  document.reviewSummary.arithmeticValidated = arithmeticIsValid(document.commercials);
  return proposalDocumentSchema.parse(document);
}

function toIsoDate(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString().slice(0, 10);
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
}

export function narrativeFromDocument(document: ProposalDocument): AiNarrative {
  return {
    executiveSummary: document.executiveSummary,
    technicalSolution: document.technicalSolution,
    implementationRoadmap: document.implementationRoadmap,
    sla: document.sla,
    assumptions: document.assumptions,
    exclusions: document.exclusions,
    risks: document.risks,
    missingInfo: document.reviewSummary.missingInfo,
    warnings: document.reviewSummary.warnings.filter((warning) => !/zero unit price|No commercial lines/.test(warning)),
  };
}

const BLOCKING = [/no commercial lines/i, /zero unit price/i, /arithmetic/i, /placeholder/i, /could not be validated/i];

export function blockingIssues(document: ProposalDocument): string[] {
  const issues: string[] = [];
  if (!document.reviewSummary.arithmeticValidated) issues.push("Commercial arithmetic did not validate.");
  if (!document.commercials.items.length) issues.push("No commercial lines are available to export.");
  for (const warning of document.reviewSummary.warnings) {
    if (BLOCKING.some((pattern) => pattern.test(warning))) issues.push(warning);
  }
  return [...new Set(issues)];
}

export function canExport(document: ProposalDocument): boolean {
  return blockingIssues(document).length === 0 && document.reviewSummary.arithmeticValidated;
}

export function sectionIdForIssue(issue: string): string {
  if (/arith|price|commercial|tax|boq/i.test(issue)) return "proposal-commercials";
  if (/assumption/i.test(issue)) return "proposal-assumptions";
  if (/exclusion/i.test(issue)) return "proposal-exclusions";
  if (/risk/i.test(issue)) return "proposal-risks";
  if (/specification|missing|hardware|model/i.test(issue)) return "proposal-technical";
  if (/sla|support|response/i.test(issue)) return "proposal-sla";
  return "proposal-review";
}

export function displayDate(iso: string): string {
  const parsed = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

