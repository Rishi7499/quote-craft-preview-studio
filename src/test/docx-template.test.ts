import { describe, expect, it } from "vitest";
import { analyzeDocxPlaceholders, buildEnterpriseDocxData, DOCX_PLACEHOLDERS, REQUIRED_DOCX_PLACEHOLDERS } from "@/lib/docx-template";
import { buildProposalDocument } from "@/lib/proposal-assemble";
import { fallbackNarrative } from "@/lib/proposal-document";
import { defaultProposalMeta } from "@/lib/proposal-boilerplate";
import { defaultEnterpriseTemplates } from "@/lib/enterprise-template";

const meta = { ...defaultProposalMeta, companyName: "Acme Systems", clientName: "Apex Logistics", projectTitle: "Network Upgrade", proposalRef: "AC-002", date: "2026-10-12", preparedBy: "Solutions Team" };
const document = buildProposalDocument({ meta, items: [{ id: 1, description: "PoE switch", qty: 2, unitPrice: 500 }], narrative: fallbackNarrative(meta, "", [{ id: 1, description: "PoE switch", qty: 2, unitPrice: 500 }], defaultEnterpriseTemplates[0]!), tax: { taxMode: "IGST", taxRate: 0.18 } });

describe("custom DOCX placeholders", () => {
  it("detects supported and unsupported placeholders", () => {
    const xml = `<w:document><w:t>{{CLIENT_NAME}}</w:t><w:t>{{BOQ_TABLE}}</w:t><w:t>{{UNKNOWN_TAG}}</w:t></w:document>`;
    expect(analyzeDocxPlaceholders(xml)).toEqual({ placeholders: ["CLIENT_NAME", "BOQ_TABLE"], unsupportedPlaceholders: ["UNKNOWN_TAG"] });
    expect(REQUIRED_DOCX_PLACEHOLDERS).toContain("GRAND_TOTAL");
  });

  it("exposes all enterprise merge values from the canonical document", () => {
    const data = buildEnterpriseDocxData(document);
    for (const tag of DOCX_PLACEHOLDERS) expect(typeof data[tag]).toBe("string");
    expect(data.GRAND_TOTAL).toContain("1,180");
    expect(data.BOQ_TABLE).toContain("PoE switch");
  });
});
