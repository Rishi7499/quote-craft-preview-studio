import type { EnterpriseTemplate } from "./enterprise-template";
import { slaRows } from "./proposal-boilerplate";
import type { ProposalMeta } from "./proposal-boilerplate";
import type { AiNarrative } from "./proposal-schema";
import type { LineItem } from "./quote-data";

export type TaxSettings = { taxMode: import("./proposal-schema").TaxMode; taxRate: number };

function architecture(items: LineItem[]): string {
  if (!items.length) return "No bill of quantities was supplied, so this is a qualified recommendation only and must be checked against existing infrastructure.";
  const names = items.slice(0, 8).map((item) => `${item.description} x ${item.qty}`).join("; ");
  return `Proposed architecture, not a survey of existing infrastructure. The BOQ lists ${names}. VLAN segmentation and PoE are discussed only against these items. No VLAN IDs, PoE budgets, resolutions, throughput or capacity figures are confirmed.`;
}

function securityText(items: LineItem[]): string {
  const firewalls = items.filter((item) => /firewall|fortigate|utm/i.test(item.description));
  if (!firewalls.length) return "Firewall placement is omitted because the supplied information does not include a firewall. Placement and throughput must be confirmed before they are in scope.";
  return `A firewall is present in the BOQ (${firewalls.map((item) => `${item.description} x ${item.qty}`).join(", ")}). Perimeter placement is a recommendation only. Throughput, licensing and policy have not been verified.`;
}

export function fallbackNarrative(meta: ProposalMeta, scope: string, items: LineItem[], template: EnterpriseTemplate): AiNarrative {
  const brief = scope.trim() || "the operational requirement was not stated and is recorded as missing";
  const client = meta.clientName.trim() || "the client organisation (name not confirmed)";
  const title = meta.projectTitle.trim() || "an enterprise technology programme";
  return {
    executiveSummary: {
      projectOverview: `${meta.companyName} proposes ${title} for ${client}. The brief covers ${brief}. This is a qualified recommendation based only on the supplied brief and BOQ.`,
      businessObjectives: ["Deliver only the hardware and quantities present in the supplied BOQ.", "Limit commercials to calculated line totals and the selected tax mode.", "Identify missing specifications before any client commitment is made."],
      expectedOutcomes: ["A proposal whose narrative and commercials come from one validated document.", "Assumptions and missing information are listed instead of invented specifications."],
    },
    technicalSolution: {
      networkArchitecture: architecture(items),
      hardwareDetails: items.map((item) => ({ description: item.description.trim() || "Untitled BOQ item", modelNumber: null, quantity: Math.max(1, Math.round(item.qty) || 1), role: "Supplied BOQ item. Its role is proposed and is not confirmed by a verified specification.", verifiedSpecifications: [] })),
      securityDesign: securityText(items),
      integrationPlan: "No integration or compatibility requirement is claimed as verified. Interfaces with existing systems remain subject to discovery.",
    },
    implementationRoadmap: [
      { phase: "Discover and confirm", duration: "To be confirmed", activities: ["Reconcile the BOQ with site conditions", "Collect missing specifications before design sign-off"], deliverables: "Confirmed scope register. No delivery date is committed." },
      { phase: "Implement supplied scope", duration: "To be confirmed after discovery", activities: ["Stage only the BOQ items", "Install against an approved method statement"], deliverables: "Installation records for supplied items. Compatibility is not pre-certified." },
      { phase: "Handover", duration: "To be confirmed", activities: ["Demonstrate installed items", "Transfer outstanding assumptions to the client"], deliverables: "Handover pack listing what was and was not verified." },
    ],
    sla: {
      supportHours: template.sla || "Support hours are not confirmed and must be agreed before they are a commitment.",
      responseTimes: slaRows.map((row) => ({ priority: row.priority, response: row.response, resolution: row.resolution })),
      escalationMatrix: [{ level: "L1", owner: "Service desk", trigger: "Ticket logged with a reproducible description" }, { level: "L2", owner: "Named service owner", trigger: "Priority 1 or a breached response target" }],
      serviceAvailability: "Service availability is not committed because it was not supplied.",
      exclusions: ["Work outside the supplied BOQ", "Unverified specifications, warranties and performance figures"],
    },
    assumptions: ["Quantities and rates come from the uploaded BOQ and have not been independently audited.", "Where a product specification was not supplied, none has been assumed.", scope.trim() ? "The one-line brief is context only and does not override the BOQ." : "No project brief was supplied."],
    exclusions: ["Civil, electrical and containment works unless they appear as BOQ lines.", "Licences, warranties and certifications that are not stated on the BOQ."],
    risks: ["Missing specifications can change compatibility, power and programme once verified.", "Tax treatment follows the selected mode and must be confirmed against the place of supply."],
    missingInfo: [...(items.length ? [] : ["No BOQ was uploaded, so hardware quantities and roles cannot be confirmed."]), "Verified product specifications, model numbers, warranty, certifications and performance figures were not supplied.", ...(meta.clientName.trim() ? [] : ["Client organisation name was not supplied."])],
    warnings: items.length ? [] : ["Export is blocked until a BOQ with valid quantities and rates is supplied."],
  };
}

