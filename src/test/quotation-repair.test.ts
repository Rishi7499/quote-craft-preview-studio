import { describe, expect, it } from "vitest";
import { INVALID_BOQ_FORMAT_ERROR, parseBoqFile } from "@/lib/boq-parser";
import { buildQuotationDocument, canExportQuotation } from "@/lib/quotation-document";
import { analyzeQuotationPlaceholders, createQuotationStarterDocx, quotationDocxData, QUOTATION_PLACEHOLDERS } from "@/lib/quotation-template";
import { createSampleBoqCsv, SAMPLE_BOQ_FILENAME } from "@/lib/sample-boq";

const quotationMeta = { companyName: "Acme Systems", clientName: "Apex Logistics", quotationNo: "QTN-001", date: "2026-10-12" };

describe("single-page quotation repair", () => {
  it("creates a sample BOQ accepted by the parser", async () => {
    const csv = createSampleBoqCsv();
    const parsed = await parseBoqFile(new File([csv], SAMPLE_BOQ_FILENAME, { type: "text/csv" }));
    expect(parsed.items).toHaveLength(6);
    expect(parsed.rejectedRows).toBe(0);
  });

  it("rejects a non-BOQ CSV with the required user-facing error", async () => {
    await expect(parseBoqFile(new File(["Name,Value\nA,1"], "bad.csv", { type: "text/csv" }))).rejects.toThrow(INVALID_BOQ_FORMAT_ERROR);
  });

  it("builds a deterministic quotation without AI", () => {
    const document = buildQuotationDocument(quotationMeta, [{ id: 1, description: "Firewall", qty: 2, unitPrice: 1000 }]);
    expect(document).not.toBeNull();
    expect(document?.commercials.grandTotal).toBe(2360);
    expect(canExportQuotation(document)).toBe(true);
  });

  it("keeps quotation placeholders separate from enterprise placeholders", async () => {
    const analysis = analyzeQuotationPlaceholders("<w:t>{{COMPANY_NAME}}</w:t><w:t>{{CLIENT_NAME}}</w:t><w:t>{{QUOTATION_NO}}</w:t><w:t>{{DATE}}</w:t><w:t>{{ITEMS_TABLE}}</w:t><w:t>{{SUBTOTAL}}</w:t><w:t>{{GST_AMOUNT}}</w:t><w:t>{{GRAND_TOTAL}}</w:t>");
    expect(analysis.placeholders).toEqual([...QUOTATION_PLACEHOLDERS]);
    const document = buildQuotationDocument(quotationMeta, [{ id: 1, description: "Firewall", qty: 1, unitPrice: 100 }])!;
    expect(quotationDocxData(document).GRAND_TOTAL).toContain("118");
    const starter = await createQuotationStarterDocx();
    expect(starter.size).toBeGreaterThan(0);
    const inspected = await import("@/lib/quotation-template").then(({ inspectQuotationTemplate }) => inspectQuotationTemplate(new File([starter], "sample.docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" })));
    expect(inspected.missingPlaceholders).toEqual([]);
  });
});
