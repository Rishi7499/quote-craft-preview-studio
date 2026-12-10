import type { LineItem } from "./quote-data";
import type { CommercialItem, ProposalCommercials, TaxMode } from "./proposal-schema";

export const DEFAULT_TAX_RATE = 0.18;
export const MAX_DOCX_BYTES = 8 * 1024 * 1024;

/** Round a rupee amount to the nearest integer via paise to avoid binary float drift. */
export function rupees(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
}

export function paise(value: number): number {
  return Math.round(rupees(value) * 100);
}

export function fromPaise(value: number): number {
  return value / 100;
}

export function itemTotal(quantity: number, unitPrice: number): number {
  const safeQuantity = Math.max(0, Math.round(quantity));
  const unitPricePaise = Math.max(0, Math.round(rupees(unitPrice) * 100));
  return fromPaise(safeQuantity * unitPricePaise);
}

export function taxLabel(mode: TaxMode, rate: number): string {
  const percent = Math.round(rate * 1000) / 10;
  if (mode === "CGST_SGST") {
    const half = Math.round((percent / 2) * 10) / 10;
    return `CGST ${half}% + SGST ${half}%`;
  }
  return `IGST ${percent}%`;
}

export function computeCommercials(
  items: Array<Pick<LineItem, "description" | "qty" | "unitPrice"> & { modelNumber?: string | null; unit?: string | null; specifications?: string | null }>,
  taxMode: TaxMode = "IGST",
  taxRate: number = DEFAULT_TAX_RATE,
): ProposalCommercials {
  const rate = Number.isFinite(taxRate) ? Math.min(Math.max(taxRate, 0), 0.28) : DEFAULT_TAX_RATE;
  const commercialItems: CommercialItem[] = items.map((item) => {
    const quantity = Math.max(1, Math.round(Number.isFinite(item.qty) ? item.qty : 1));
    const unitPrice = rupees(Math.max(0, item.unitPrice));
    return {
      description: item.description.trim() || "Untitled line",
      modelNumber: item.modelNumber?.trim() || null,
      quantity,
      unit: item.unit?.trim() || "Nos",
      unitPrice,
      total: itemTotal(quantity, unitPrice),
      specifications: item.specifications?.trim() || null,
    };
  });
  const subtotalPaise = commercialItems.reduce((sum, item) => sum + paise(item.total), 0);
  const taxPaise = Math.round(subtotalPaise * rate);
  return {
    items: commercialItems,
    subtotal: fromPaise(subtotalPaise),
    taxMode,
    taxRate: rate,
    taxAmount: fromPaise(taxPaise),
    grandTotal: fromPaise(subtotalPaise + taxPaise),
  };
}

/** Deterministic check that stored totals match quantity × rate and the selected tax mode. */
export function arithmeticIsValid(commercials: ProposalCommercials): boolean {
  if (!Number.isFinite(commercials.taxRate) || commercials.taxRate < 0 || commercials.taxRate > 0.28) return false;
  let subtotalPaise = 0;
  for (const item of commercials.items) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1) return false;
    if (item.unitPrice < 0 || item.total < 0) return false;
    if (paise(item.total) !== paise(itemTotal(item.quantity, item.unitPrice))) return false;
    subtotalPaise += paise(item.total);
  }
  const taxPaise = Math.round(subtotalPaise * commercials.taxRate);
  return (
    paise(commercials.subtotal) === subtotalPaise &&
    paise(commercials.taxAmount) === taxPaise &&
    paise(commercials.grandTotal) === subtotalPaise + taxPaise
  );
}
