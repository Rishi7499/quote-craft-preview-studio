import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, FileText, Sparkles } from "lucide-react";
import { computeTotals, formatINR, sampleItems } from "@/lib/quote-data";
import { Tilt } from "./motion";

export function MiniDashboard() {
  const reduce = useReducedMotion();
  return (
    <motion.div className="auth-preview w-full max-w-[340px]" animate={reduce ? {} : { y: [0, -9, 0], rotate: [-2, 0, -2] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
      <Tilt className="overflow-hidden rounded-xl border border-paper-line bg-paper text-paper-foreground shadow-paper">
        <div className="flex items-center justify-between border-b border-paper-line bg-ink px-4 py-3 text-ink-foreground">
          <span className="flex items-center gap-2 text-xs font-bold"><FileText className="h-4 w-4 text-brand" />Quote<span className="-ml-2 text-brand">AI</span></span>
          <span className="flex gap-1" aria-hidden="true">{[0, 1, 2].map(i => <span key={i} className="h-1.5 w-1.5 rounded-full bg-ink-muted/60" />)}</span>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between"><span className="text-xs font-bold">Quotation #1025</span><span className="flex items-center gap-1 rounded-full bg-brand-soft px-2 py-1 text-[9px] font-bold text-brand-deep"><Sparkles className="h-3 w-3" />AI ready</span></div>
          <table className="mt-3 w-full text-[10px]"><thead className="text-paper-muted"><tr className="border-b border-paper-line"><th className="pb-2 text-left">Product</th><th className="pb-2 text-center">Qty</th><th className="pb-2 text-right">Amount</th></tr></thead>
            <tbody>{sampleItems.map(i => <tr key={i.id} className="border-b border-paper-line"><td className="py-2">{i.description}</td><td className="text-center">{i.qty}</td><td className="text-right">{formatINR(i.unitPrice)}</td></tr>)}</tbody>
          </table>
          <div className="mt-3 flex items-center justify-between text-xs"><span className="text-paper-muted">Grand total</span><span className="font-extrabold">{formatINR(computeTotals(sampleItems).grandTotal)}</span></div>
          <div className="mt-4 flex items-center justify-between border-t border-paper-line pt-3"><span className="flex items-center gap-1 text-[10px] font-semibold text-success"><Check className="h-3 w-3" />Quotation generated</span><ArrowUpRight className="h-4 w-4 text-brand" /></div>
        </div>
      </Tilt>
    </motion.div>
  );
}