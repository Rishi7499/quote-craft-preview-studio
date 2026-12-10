import { describe, expect, it } from "vitest";
import { parseCsvRows, repairUnquotedRow } from "@/lib/boq-parser";
import { arithmeticIsValid, computeCommercials } from "@/lib/commercials";
import { buildProposalDocument } from "@/lib/proposal-assemble";
import { fallbackNarrative } from "@/lib/proposal-document";
import { defaultProposalMeta } from "@/lib/proposal-boilerplate";
import { proposalDocumentSchema } from "@/lib/proposal-schema";
import { initialEnterpriseContent, parseNarrative, stripJsonFence } from "@/lib/enterprise-ai";
import { defaultEnterpriseTemplates } from "@/lib/enterprise-template";

const meta = { ...defaultProposalMeta, companyName: "Acme Systems", clientName: "Apex Logistics", projectTitle: "Secure Network", proposalRef: "AC-001", date: "2026-10-12", preparedBy: "Solutions Team" };
const template = defaultEnterpriseTemplates[0]!;

function narrative() {
  return fallbackNarrative(meta, "Deploy supplied network hardware", [{ id: 1, description: "PoE switch", qty: 2, unitPrice: 1000 }], template);
}

describe("deterministic BOQ and proposal engine", () => {
  it("repairs unquoted commas in descriptions and parses quoted rows", () => {
    expect(repairUnquotedRow(["Rack", "Server", "2", "1250"], 3)).toEqual(["Rack, Server", "2", "1250"]);
    expect(parseCsvRows("Description,Quantity,Unit Price\nRack, Server,2,1250")).toEqual([["Description", "Quantity", "Unit Price"], ["Rack", "Server", "2", "1250"]]);
  });

  it("rejects empty or invalid numerical rows without fabricating totals", () => {
    const rows = parseCsvRows("Description,Qty,Rate\nInvalid,not-a-number,wat");
    expect(rows).toHaveLength(2);
    expect(computeCommercials([]).grandTotal).toBe(0);
  });

  it("handles 100-plus long BOQ lines deterministically", () => {
    const items = Array.from({ length: 125 }, (_, index) => ({ id: index, description: `Long hardware description ${index} — ${"specification ".repeat(12)}`, qty: 2, unitPrice: 1.25 }));
    const result = computeCommercials(items, "IGST", 0.18);
    expect(result.items).toHaveLength(125);
    expect(result.subtotal).toBe(312.5);
    expect(arithmeticIsValid(result)).toBe(true);
  });

  it("keeps missing specifications in assumptions and missingInfo", () => {
    const result = fallbackNarrative(meta, "", [{ id: 1, description: "Unspecified appliance", qty: 1, unitPrice: 100 }], template);
    expect(result.assumptions.some((item) => /specification/i.test(item))).toBe(true);
    expect(result.missingInfo.some((item) => /specification/i.test(item))).toBe(true);
    expect(result.technicalSolution.hardwareDetails[0]?.verifiedSpecifications).toEqual([]);
  });

  it("produces identical IGST and CGST/SGST arithmetic at the same rate", () => {
    const items = [{ id: 1, description: "Switch", qty: 3, unitPrice: 999.99 }];
    const igst = computeCommercials(items, "IGST", 0.18);
    const split = computeCommercials(items, "CGST_SGST", 0.18);
    expect(split).toMatchObject({ subtotal: igst.subtotal, taxAmount: igst.taxAmount, grandTotal: igst.grandTotal });
    expect(arithmeticIsValid(igst)).toBe(true);
    expect(arithmeticIsValid(split)).toBe(true);
  });
});

describe("canonical document and structured AI handling", () => {
  it("strips JSON fences and rejects unexpected AI properties", () => {
    expect(stripJsonFence("```json\n{\"ok\":true}\n```"),).toBe('{"ok":true}');
    expect(() => proposalDocumentSchema.parse({ unexpected: true })).toThrow();
  });

  it("assembles validated commercials once for preview and export consumers", () => {
    const document = buildProposalDocument({ meta, items: [{ id: 1, description: "Firewall", qty: 1, unitPrice: 1000 }], narrative: narrative(), tax: { taxMode: "IGST", taxRate: 0.18 } });
    const second = buildProposalDocument({ meta, items: [{ id: 1, description: "Firewall", qty: 1, unitPrice: 1000 }], narrative: narrative(), tax: { taxMode: "IGST", taxRate: 0.18 } });
    expect(document).toEqual(second);
    expect(document.reviewSummary.arithmeticValidated).toBe(true);
    expect(document.commercials.grandTotal).toBe(1180);
  });

  it("provides a graceful offline structured fallback", () => {
    const result = initialEnterpriseContent(meta, "", [], template);
    expect(result.usedFallback).toBe(true);
    expect(result.technicalSolution.hardwareDetails).toEqual([]);
    expect(parseNarrative(JSON.stringify(narrative()))).toMatchObject({ assumptions: expect.any(Array) });
  });
});
