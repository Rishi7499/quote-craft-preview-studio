import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, CloudUpload, Download, FileSpreadsheet, FileText, Loader2, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/quote/AppShell";
import { QuotationSheet } from "@/components/quote/QuotationSheet";
import { SlidingTabs } from "@/components/quote/SlidingTabs";
import { MotionButton, press } from "@/components/quote/motion";
import { INITIAL_PROGRESS, ProcessingCard } from "@/components/quote/ProcessingCard";
import { sampleItems, type LineItem } from "@/lib/quote-data";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({ meta: [
    { title: "Dashboard — QuoteAI" }, { name: "description", content: "Upload data and generate AI quotations." },
    { property: "og:title", content: "Dashboard — QuoteAI" }, { property: "og:description", content: "Upload data and generate AI quotations." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Dashboard,
});

const TABS = ["Preview", "Data Preview", "Activity Log"] as const;
const TEMPLATES = ["Modern Blue", "Minimal Corporate", "Simple Business"];

function Dashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const [template, setTemplate] = useState<string | null>(null);
  const [tplOpen, setTplOpen] = useState(false);
  const [pct, setPct] = useState(INITIAL_PROGRESS);
  const [status, setStatus] = useState<"idle" | "running" | "done">("idle");
  const [tab, setTab] = useState<(typeof TABS)[number]>("Preview");
  const [items, setItems] = useState<LineItem[]>(sampleItems);
  const [log, setLog] = useState<string[]>(["Workspace ready"]);
  const input = useRef<HTMLInputElement>(null);
  const frame = useRef<number | null>(null);
  useEffect(() => () => { if (frame.current !== null) cancelAnimationFrame(frame.current); }, []);

  const accept = (f?: File) => {
    if (!f) return;
    if (!/\.(xlsx|xls|csv)$/i.test(f.name)) { toast.error("Please upload an .xlsx, .xls or .csv file"); return; }
    if (f.size > 10 * 1024 * 1024) { toast.error("File is larger than 10MB"); return; }
    setFile(f); setLog((l) => [`Uploaded ${f.name}`, ...l]); toast.success(`${f.name} ready`);
  };

  const generate = () => {
    if (status === "running") return;
    setStatus("running"); setPct(INITIAL_PROGRESS); setTab("Preview");
    const start = performance.now(), dur = 4800;
    const tick = () => {
      const p = Math.min(100, INITIAL_PROGRESS + ((performance.now() - start) / dur) * (100 - INITIAL_PROGRESS));
      setPct(p);
      if (p < 100) frame.current = requestAnimationFrame(tick);
      else {
        setStatus("done");
        setLog((l) => [`Quotation QTN-2025-1025 generated${file ? ` from ${file.name}` : ""}`, ...l]);
        toast.success("Quotation generated");
      }
    };
    frame.current = requestAnimationFrame(tick);
  };

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Generate professional quotations with the power of AI" />
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] xl:grid-cols-[minmax(300px,4fr)_minmax(0,6fr)]">
        <div className="space-y-4">
          <motion.div className="rounded-lg border border-border bg-card p-4 shadow-card" whileHover={{ y: -2 }}>
            <div
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); accept(e.dataTransfer.files[0]); }}
              className={`relative flex flex-col items-center rounded-lg px-4 py-5 text-center transition-colors ${drag ? "dash-border bg-brand-soft" : "border-2 border-dashed border-border"}`}
            >
              <motion.div animate={drag ? { scale: [1, 1.15, 1] } : { y: [0, -5, 0] }} transition={{ duration: drag ? 0.8 : 2.4, repeat: Infinity }}>
                <CloudUpload className="h-10 w-10 text-brand" />
              </motion.div>
              {file ? (
                <div className="mt-3 flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm font-medium">
                  <FileSpreadsheet className="h-4 w-4 text-success" />{file.name}
                  <MotionButton variant="unstyled" size="unstyled" aria-label="Remove file" onClick={() => setFile(null)}><X className="h-4 w-4 text-muted-foreground" /></MotionButton>
                </div>
              ) : (<p className="mt-3 text-sm font-semibold">Drag & drop your Excel/CSV file here<br /><span className="font-normal text-muted-foreground">or</span></p>)}
              <MotionButton variant="unstyled" size="unstyled" {...press} onClick={() => input.current?.click()} className="shimmer mt-3 rounded-lg bg-gradient-brand px-5 py-2 text-sm font-semibold text-brand-foreground shadow-brand">Browse Files →</MotionButton>
              <input ref={input} type="file" accept=".xlsx,.xls,.csv" hidden onChange={(e) => accept(e.target.files?.[0])} />
              <p className="mt-3 text-xs text-muted-foreground">Supported: .xlsx, .xls, .csv | Max size: 10MB</p>
            </div>
            <div className="relative mt-4">
              <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold"><FileText className="h-4 w-4 text-brand" />Your Template <span className="font-normal text-muted-foreground">(Optional)</span></p>
              <MotionButton variant="unstyled" size="unstyled" onClick={() => setTplOpen((o) => !o)} className="flex w-full items-center justify-between rounded-lg border border-border bg-surface px-3 py-2.5 text-sm">
                <span className={template ? "" : "text-muted-foreground"}>{template ?? "Choose your custom template"}</span>
                <motion.span animate={{ rotate: tplOpen ? 180 : 0 }}><ChevronDown className="h-4 w-4" /></motion.span>
              </MotionButton>
              <AnimatePresence>
                {tplOpen && (
                  <motion.ul initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="absolute z-20 mt-1 w-full rounded-lg border border-border bg-popover p-1 shadow-card">
                    {TEMPLATES.map((t) => (
                      <li key={t}><MotionButton variant="unstyled" size="unstyled" onClick={() => { setTemplate(t); setTplOpen(false); }} className="flex w-full items-center justify-between rounded-md px-3 py-2 text-sm hover:bg-muted">{t}{template === t && <Check className="h-4 w-4 text-brand" />}</MotionButton></li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
            <MotionButton variant="unstyled" size="unstyled" {...press} onClick={generate} disabled={status === "running"} className="shimmer mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand py-3 font-bold text-brand-foreground shadow-brand disabled:opacity-80">
              {status === "running" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}Generate Quotation <Sparkles className="h-4 w-4" />
            </MotionButton>
          </motion.div>

          <ProcessingCard pct={pct} status={status} />
        </div>

        <div className="min-w-0 rounded-lg border border-border bg-card p-4 shadow-card">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SlidingTabs id="preview" tabs={TABS} value={tab} onChange={setTab} />
            <MotionButton variant="unstyled" size="unstyled" {...press} onClick={() => toast.success(status === "done" ? "Downloading QTN-2025-1025.pdf" : "Generate a quotation first")} className="shimmer flex items-center gap-2 rounded-lg bg-gradient-brand px-4 py-2 text-sm font-semibold text-brand-foreground shadow-brand"><Download className="h-4 w-4" />Download PDF</MotionButton>
          </div>
          <div className="mt-4 min-h-[510px] rounded-lg bg-surface px-3 py-4">
            <AnimatePresence mode="wait">
              <motion.div key={tab + (status === "done" ? "d" : "")} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.12 }}>
                {tab === "Preview" && <QuotationSheet items={items} />}
                {tab === "Data Preview" && (
                  <div className="overflow-x-auto rounded-lg border border-border bg-card">
                    <table className="w-full text-sm">
                      <thead className="bg-muted text-left"><tr><th className="p-2">#</th><th className="p-2">Product</th><th className="p-2">Qty</th><th className="p-2">Unit Price (₹)</th></tr></thead>
                      <tbody>
                        {items.map((it, idx) => (
                          <motion.tr key={it.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }} className="border-t border-border">
                            <td className="p-2">{idx + 1}</td>
                            <td className="p-1"><input value={it.description} onChange={(e) => setItems((a) => a.map((x) => x.id === it.id ? { ...x, description: e.target.value } : x))} className="w-full rounded-md bg-transparent px-2 py-1 focus:bg-surface focus:outline-hidden focus:ring-2 focus:ring-brand/30" /></td>
                            <td className="p-1"><input type="number" min={0} value={it.qty} onChange={(e) => setItems((a) => a.map((x) => x.id === it.id ? { ...x, qty: Number(e.target.value) || 0 } : x))} className="w-16 rounded-md bg-transparent px-2 py-1 focus:bg-surface focus:outline-hidden focus:ring-2 focus:ring-brand/30" /></td>
                            <td className="p-1"><input type="number" min={0} value={it.unitPrice} onChange={(e) => setItems((a) => a.map((x) => x.id === it.id ? { ...x, unitPrice: Number(e.target.value) || 0 } : x))} className="w-28 rounded-md bg-transparent px-2 py-1 focus:bg-surface focus:outline-hidden focus:ring-2 focus:ring-brand/30" /></td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                    <MotionButton variant="unstyled" size="unstyled" onClick={() => setItems((a) => [...a, { id: Date.now(), description: "New item", qty: 1, unitPrice: 0 }])} className="w-full border-t border-border p-2 text-sm font-semibold text-brand hover:bg-muted">+ Add row</MotionButton>
                  </div>
                )}
                {tab === "Activity Log" && (
                  <ul className="space-y-2">
                    {log.map((l, i) => (
                      <motion.li key={l + i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="flex items-center gap-3 rounded-lg bg-card p-3 text-sm shadow-card"><span className="h-2 w-2 rounded-full bg-brand" />{l}</motion.li>
                    ))}
                  </ul>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}
