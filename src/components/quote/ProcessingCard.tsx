import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";

export const INITIAL_PROGRESS = 78;
export function ProcessingCard({ pct, status, steps = ["Analyzing data", "Fixing errors", "Applying your template", "Generating PDF"] }: { pct: number; status: "idle" | "running" | "done"; steps?: readonly string[] }) {
  const circumference = 2 * Math.PI * 25;
  return (
    <motion.section initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-4 rounded-lg border border-border bg-card p-4 shadow-card" aria-label="Quotation processing">
      <div className="relative h-16 w-16 shrink-0" role="progressbar" aria-label="Quotation progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
        <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="32" cy="32" r="25" fill="none" strokeWidth="6" className="stroke-brand-soft" />
          <motion.circle cx="32" cy="32" r="25" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-brand" strokeDasharray={circumference} initial={false} animate={{ strokeDashoffset: circumference * (1 - pct / 100) }} transition={{ duration: 0.25 }} />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-brand">{Math.round(pct)}%</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-1"><h2 className="text-sm font-bold">{status === "done" ? "Completed" : status === "running" ? "Processing..." : "Ready to generate"}</h2><span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand-deep">{status === "done" ? "Done" : status === "running" ? "In progress" : "Idle"}</span></div>
        <ul className="mt-2 space-y-1.5">{steps.map((label, i) => {
          const done = pct >= (i + 1) * 25;
          return <motion.li key={label} initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className={`flex items-center gap-2 text-xs ${done ? "text-foreground" : "text-muted-foreground"}`}>
            {done ? <motion.span initial={{ scale: 0.7 }} animate={{ scale: 1 }} className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-success text-primary-foreground"><Check className="h-2.5 w-2.5" strokeWidth={3} /></motion.span> : status === "running" ? <Loader2 className="h-4 w-4 shrink-0 animate-spin text-brand" /> : <span className="h-4 w-4 shrink-0 rounded-full border-2 border-border" />}{label}
          </motion.li>;
        })}</ul>
      </div>
    </motion.section>
  );
}