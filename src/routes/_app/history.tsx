import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/quote/AppShell";
import { PlanCards } from "@/components/quote/PlanCards";
import { MotionButton, press } from "@/components/quote/motion";
import { historyRows } from "@/lib/quote-data";

const meta = (t: string, d: string) => ({ meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] });

export const Route = createFileRoute("/_app/history")({
  head: () => meta("History & Billing — QuoteAI", "Track your quotations and manage your subscription."),
  component: HistoryPage,
});

export function HistoryPage() {
  return (
    <>
      <PageHeader title="History & Billing" subtitle="Track your quotations and manage your subscription"
        action={<select aria-label="Time range" className="rounded-lg border border-border bg-card px-3 py-2 text-sm font-semibold" defaultValue="3"><option value="1">Last Month</option><option value="3">Last 3 Months</option><option value="12">Last 12 Months</option></select>} />
      <div className="mb-6 rounded-lg border border-border bg-card p-5 shadow-card">
        <h2 className="mb-4 font-bold">Quotation History</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-sm">
            <thead className="text-left text-muted-foreground"><tr><th className="pb-3">#</th><th className="pb-3">Date</th><th className="pb-3">File Name</th><th className="pb-3">Status</th><th className="pb-3">Action</th></tr></thead>
            <motion.tbody initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.08 } } }}>
              {historyRows.map((r) => (
                <motion.tr key={r.id} variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }} className="border-t border-border hover:bg-surface">
                  <td className="py-3.5 font-semibold">{r.id}</td><td>{r.date}</td><td>{r.file}</td>
                  <td><span className="inline-flex items-center gap-2 font-semibold text-success"><span className="relative flex h-2.5 w-2.5"><span className="absolute inset-0 animate-ping rounded-full bg-success opacity-60" /><span className="relative h-2.5 w-2.5 rounded-full bg-success" /></span>Generated</span></td>
                  <td><MotionButton variant="unstyled" size="unstyled" {...press} onClick={() => toast.success(`Downloading ${r.id}.pdf`)} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-soft px-3 py-1.5 font-semibold text-brand"><Download className="h-3.5 w-3.5" />Download</MotionButton></td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>
        </div>
      </div>
      <PlanCards />
    </>
  );
}
