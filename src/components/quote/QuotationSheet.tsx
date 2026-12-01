import { motion } from "framer-motion";
import { computeTotals, formatINR, type LineItem } from "@/lib/quote-data";
import { LogoMark } from "./Logo";
import { Counter } from "./motion";

export function QuotationSheet({ items }: { items: LineItem[] }) {
  const t = computeTotals(items);
  const row = { hidden: { opacity: 0, x: -10 }, show: { opacity: 1, x: 0 } };
  return (
    <motion.div initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 180, damping: 22 }}
      className="relative mx-auto aspect-[1/1.414] w-full max-w-md overflow-hidden rounded-md bg-white p-6 text-[11px] text-neutral-800 shadow-card">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
        <div className="flex items-center gap-1.5 text-neutral-900"><LogoMark className="h-7 w-7" /><span className="font-extrabold">KG TECHNOSYSTEMS</span></div>
        <div className="flex gap-2 text-[9px] font-bold text-neutral-500"><span>APPLE</span><span>FORTINET</span><span>AWS</span></div>
      </div>
      <h2 className="mt-4 text-center text-lg font-extrabold tracking-wide text-neutral-900">QUOTATION</h2>
      <dl className="mt-3 grid grid-cols-[90px_1fr] gap-y-0.5">
        <dt className="font-semibold">Quotation No.</dt><dd>: QTN-2025-1025</dd>
        <dt className="font-semibold">Date</dt><dd>: 01 Dec 2025</dd>
        <dt className="font-semibold">Valid Till</dt><dd>: 08 Dec 2025</dd>
      </dl>
      <motion.table className="mt-4 w-full border-collapse" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.25 } } }}>
        <thead><tr className="bg-neutral-100 text-left"><th className="p-1.5">Sr.</th><th className="p-1.5">Product</th><th className="p-1.5 text-center">Qty</th><th className="p-1.5 text-right">Unit (₹)</th><th className="p-1.5 text-right">Total (₹)</th></tr></thead>
        <tbody>
          {items.map((i, idx) => (
            <motion.tr key={i.id} variants={row} className="border-b border-neutral-100">
              <td className="p-1.5">{idx + 1}</td><td className="p-1.5">{i.description}</td><td className="p-1.5 text-center">{i.qty}</td>
              <td className="p-1.5 text-right">{i.unitPrice.toLocaleString("en-IN")}</td><td className="p-1.5 text-right">{(i.qty * i.unitPrice).toLocaleString("en-IN")}</td>
            </motion.tr>
          ))}
        </tbody>
      </motion.table>
      <div className="ml-auto mt-3 w-48 space-y-1">
        <div className="flex justify-between"><span className="font-semibold">Subtotal</span><Counter value={t.subtotal} format={formatINR} /></div>
        <div className="flex justify-between"><span>GST (18%)</span><Counter value={t.gst} format={formatINR} /></div>
        <div className="flex justify-between border-t border-neutral-200 pt-1 text-xs font-extrabold"><span>Grand Total</span><Counter value={t.grandTotal} format={formatINR} /></div>
      </div>
      <p className="mt-6 text-neutral-500">Thank you for your business!</p>
      <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-brand opacity-90 [clip-path:polygon(0_100%,100%_10%,100%_100%)]" />
    </motion.div>
  );
}
