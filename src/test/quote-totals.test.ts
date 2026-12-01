import { describe, it, expect } from "vitest";
import { computeTotals } from "@/lib/quote-data";

describe("computeTotals", () => {
  it("adds 18% GST to the subtotal for the grand total", () => {
    const t = computeTotals([{ id: 1, description: "x", qty: 2, unitPrice: 50000 }]);
    expect(t).toEqual({ subtotal: 100000, gst: 18000, grandTotal: 118000 });
  });
});
