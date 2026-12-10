import { motion } from "framer-motion";
import { computeTotals, formatINR, type LineItem } from "@/lib/quote-data";
import type { QuotationDocument } from "@/lib/quotation-schema";
import type { QuotationTemplateInfo } from "@/lib/quotation-template";
import { Apple } from "lucide-react";
import { Counter } from "./motion";

export function QuotationSheet({
  items,
  quotation,
  customTemplate,
}: {
  items: LineItem[];
  quotation?: QuotationDocument | null;
  customTemplate?: QuotationTemplateInfo | null;
}) {
  const legacyTotals = computeTotals(items);
  const totals = quotation?.commercials;
  const t = totals ?? legacyTotals;
  const row = { hidden: { opacity: 0, x: -10 }, show: { opacity: 1, x: 0 } };

  const isCustom = Boolean(customTemplate);
  const customTitle = customTemplate?.fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
  const companyLabel = isCustom ? (customTitle || "QUOTATION") : (quotation?.meta.companyName ?? "KG Technosystems LLP");

  return (
    <motion.div
      initial={{ opacity: 0.85, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.12 }}
      className="quotation-print-area relative mx-auto flex aspect-[1/1.414] w-full max-w-[440px] flex-col overflow-hidden rounded-xl border border-paper-line bg-paper text-[10px] text-paper-foreground shadow-paper"
    >
      <div className="px-5 pt-5 sm:px-6">
        {isCustom ? (
          <div className="border-b-2 border-slate-900 pb-3">
            <span className="inline-block rounded bg-orange-50 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-orange-700">
              Template: {customTemplate?.fileName}
            </span>
            <div className="mt-1.5 text-lg font-extrabold leading-tight text-slate-900">{companyLabel}</div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-line pb-3">
            <div className="text-partner">
              <div className="font-serif text-3xl font-black italic leading-none">
                {quotation?.meta.companyName ?? "KG"}
                <span className="text-brand">.</span>
              </div>
              <span className="text-[7px] font-extrabold">{quotation?.meta.companyName ?? "KG TECHNOSYSTEMS"}</span>
            </div>
            <div className="flex items-center gap-2 text-paper-foreground">
              <span className="border-r border-paper-line pr-2" aria-label="Apple">
                <Apple className="h-5 w-5" fill="currentColor" />
              </span>
              <span className="border-r border-paper-line pr-2 text-[8px] font-extrabold">
                FORTINET<span className="text-brand">.</span>
              </span>
              <span className="text-base font-semibold">
                aws
                <span className="block h-1.5 rounded-b-full border-b-2 border-brand" />
              </span>
            </div>
          </div>
        )}

        <h2 className="mt-4 text-center text-base font-extrabold">QUOTATION</h2>
        <dl className="mt-3 grid grid-cols-[90px_1fr] gap-y-0.5">
          <dt className="font-semibold">Quotation No.</dt>
          <dd>: {quotation?.meta.quotationNo ?? "Draft"}</dd>
          <dt className="font-semibold">Date</dt>
          <dd>: {quotation?.meta.date ?? new Date().toISOString().slice(0, 10)}</dd>
          <dt className="font-semibold">Valid Till</dt>
          <dd>: {quotation ? `${quotation.meta.validityDays} days` : "30 days"}</dd>
        </dl>

        <motion.table
          className="mt-4 w-full border-collapse text-[9px]"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.04 } } }}
        >
          <thead>
            <tr className="border-y border-paper-line bg-paper-line/40 text-left">
              <th className="p-1">Sr.</th>
              <th className="p-1">Product</th>
              <th className="p-1 text-center">Qty</th>
              <th className="p-1 text-right">Unit (₹)</th>
              <th className="p-1 text-right">Total (₹)</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i, idx) => (
              <motion.tr key={i.id} variants={row} className="border-b border-paper-line">
                <td className="p-1.5">{idx + 1}</td>
                <td className="max-w-36 break-words p-1.5">{i.description}</td>
                <td className="p-1 text-center">{i.qty}</td>
                <td className="p-1 text-right">{i.unitPrice.toLocaleString("en-IN")}</td>
                <td className="p-1 text-right">{(i.qty * i.unitPrice).toLocaleString("en-IN")}</td>
              </motion.tr>
            ))}
          </tbody>
        </motion.table>

        <div className="ml-auto mt-3 w-48 space-y-1">
          <div className="flex justify-between">
            <span className="font-semibold">Subtotal</span>
            <Counter value={t.subtotal} format={formatINR} />
          </div>
          <div className="flex justify-between">
            <span>GST (18%)</span>
            <Counter value={quotation ? quotation.commercials.taxAmount : legacyTotals.gst} format={formatINR} />
          </div>
          <div className="flex justify-between border-t border-paper-line pt-2 text-xs font-extrabold">
            <span>Grand Total</span>
            <Counter value={t.grandTotal} format={formatINR} />
          </div>
        </div>
        <p className="mb-5 mt-6 text-paper-muted">Thank you for your business!</p>
      </div>
      <div className="paper-footer shrink-0" aria-hidden="true" />
    </motion.div>
  );
}
