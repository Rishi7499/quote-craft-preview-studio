import { motion } from "framer-motion";
import { CheckCircle2, Crown } from "lucide-react";
import { toast } from "sonner";
import { Counter, press } from "./motion";

export function PlanCards() {
  const used = 3, limit = 10;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold"><Crown className="h-4 w-4 text-brand" fill="currentColor" />Your Plan</p>
            <p className="mt-1 text-lg font-extrabold">Free Plan</p>
            <p className="text-sm text-muted-foreground"><Counter value={used} /> / {limit} Quotations Used</p>
          </div>
          <motion.button {...press} onClick={() => toast("Plan management coming soon")} className="rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-brand-soft">Manage Plan</motion.button>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-muted">
          <motion.div className="h-full origin-left rounded-full bg-gradient-brand" style={{ width: "100%" }} initial={{ scaleX: 0 }} animate={{ scaleX: used / limit }} transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }} />
        </div>
      </div>
      <motion.div whileHover={{ y: -4 }} className="relative overflow-hidden rounded-2xl bg-ink p-6 text-center text-ink-foreground shadow-brand">
        <div className="pointer-events-none absolute -top-16 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-brand/40 blur-3xl" />
        <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 2.5, repeat: Infinity }} className="relative mx-auto w-fit"><Crown className="h-9 w-9 text-brand" fill="currentColor" /></motion.div>
        <p className="relative mt-2 text-lg font-extrabold">Upgrade to Pro</p>
        <p className="relative mt-1 text-sm text-ink-muted">Unlock unlimited quotations, advanced templates and more.</p>
        <ul className="relative mt-4 space-y-2 text-left text-sm">
          {["Unlimited Generations", "Premium Templates", "Priority Support"].map((f) => <li key={f} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-brand" />{f}</li>)}
        </ul>
        <motion.button {...press} onClick={() => toast.success("Checkout will be connected soon")} className="shimmer relative mt-5 w-full rounded-lg bg-gradient-brand py-2.5 text-sm font-bold text-brand-foreground">Upgrade Now →</motion.button>
      </motion.div>
    </div>
  );
}
