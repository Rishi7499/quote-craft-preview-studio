import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { CloudUpload, MoreVertical, Plus, Stamp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/quote/AppShell";
import { SlidingTabs } from "@/components/quote/SlidingTabs";
import { MotionButton, Tilt, press, rise, stagger } from "@/components/quote/motion";
import { EnterpriseTemplateEditor } from "@/components/quote/EnterpriseTemplateEditor";
import { TemplateManagementCards } from "@/components/quote/TemplateManagementCards";
import { extractTemplateSections, loadEnterpriseTemplates, saveEnterpriseTemplate, type EnterpriseTemplate } from "@/lib/enterprise-template";

export const Route = createFileRoute("/_app/templates")({
  head: () => ({ meta: [{ title: "Templates & Branding â€” QuoteAI" }, { name: "description", content: "Manage your logos, templates and branding." }, { property: "og:title", content: "Templates & Branding â€” QuoteAI" }, { property: "og:description", content: "Manage your logos, templates and branding." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Templates,
});

const TABS = ["Templates", "Branding Assets", "Stamps & Signatures"] as const;
const TPLS = [
  { name: "Modern Blue", tag: "Default Template", accent: "bg-chart-3" },
  { name: "Minimal Corporate", tag: "Premium", accent: "bg-brand" },
  { name: "Simple Business", tag: "Classic", accent: "bg-chart-2" },
];

function MiniSheet({ accent }: { accent: string }) {
  return (
    <div className="aspect-[4/3] rounded-lg bg-paper p-3">
      <div className={`h-2 w-10 rounded ${accent}`} />
      <div className="mx-auto mt-2 h-1.5 w-16 rounded bg-paper-muted/40" />
      {[0, 1, 2, 3, 4].map((i) => <div key={i} className="mt-1.5 flex gap-1"><div className="h-1 flex-1 rounded bg-paper-line" /><div className="h-1 w-6 rounded bg-paper-line" /></div>)}
      <div className={`ml-auto mt-2 h-1.5 w-10 rounded ${accent} opacity-60`} />
    </div>
  );
}

function AssetCard({ label, kind }: { label: string; kind: "logo" | "stamp" | "signature" }) {
  const [src, setSrc] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <Tilt className="rounded-lg border border-border bg-card p-4 text-center shadow-card">
      <div className="flex h-24 items-center justify-center rounded-lg bg-surface">
        {src ? <img src={src} alt={label} className="max-h-20 max-w-full object-contain" /> :
          kind === "logo" ? <span className="text-2xl font-black italic text-chart-3">KG</span> :
          kind === "stamp" ? <Stamp className="h-12 w-12 text-chart-3" /> :
          <span className="font-serif text-2xl italic text-chart-3">J. Doe</span>}
      </div>
      <p className="mt-2 text-sm font-semibold">{label}</p>
      <MotionButton variant="unstyled" size="unstyled" onClick={() => ref.current?.click()} className="mt-1 text-sm font-semibold text-brand hover:underline">Change</MotionButton>
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) { setSrc(URL.createObjectURL(f)); toast.success(`${label} updated`); } }} />
    </Tilt>
  );
}

function Templates() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Templates");
  const [active, setActive] = useState("Modern Blue");
  const [custom, setCustom] = useState<EnterpriseTemplate[]>([]);
  const [drag, setDrag] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editTemplate, setEditTemplate] = useState<EnterpriseTemplate | undefined>();
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => setCustom(loadEnterpriseTemplates()), []);
  const add = async (f?: File) => { if (!f) return; if (!/\.(docx|pdf|txt|md)$/i.test(f.name)) { toast.error("Upload a .docx, .pdf, .txt or .md template"); return; } try { const extracted = await extractTemplateSections(f); setEditTemplate({ ...extracted, id: "", createdAt: "" }); setEditorOpen(true); } catch { toast.error("This template could not be read"); } }; 
  const openNew = () => { setEditTemplate(undefined); setEditorOpen(true); };
  const saveTemplate = (next: EnterpriseTemplate) => { saveEnterpriseTemplate(next); setCustom(loadEnterpriseTemplates()); setEditorOpen(false); setEditTemplate(undefined); };
  return (
    <>
      <PageHeader title="Templates & Branding" subtitle="Manage your logos, templates and branding elements"
        action={<MotionButton variant="unstyled" size="unstyled" {...press} onClick={openNew} className="shimmer flex items-center gap-2 rounded-lg bg-gradient-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground shadow-brand"><Plus className="h-4 w-4" />Add New Template</MotionButton>} />
      <input ref={ref} type="file" accept=".docx,.pdf,.txt,.md" hidden onChange={(e) => add(e.target.files?.[0])} />
      <TemplateManagementCards />
      <SlidingTabs id="tpl" tabs={TABS} value={tab} onChange={setTab} className="mb-4" />
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.12 }}>
          {tab === "Templates" && (
            <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <motion.div variants={rise}>
                <div onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files[0]); }}
                  onClick={() => ref.current?.click()}
                  className={`flex h-full min-h-56 cursor-pointer flex-col items-center justify-center rounded-lg bg-card p-6 text-center ${drag ? "dash-border" : "border-2 border-dashed border-brand/40"}`}>
                  <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 2.4, repeat: Infinity }}><CloudUpload className="h-10 w-10 text-brand" /></motion.div>
                  <p className="mt-3 font-bold">Upload Template</p><p className="text-sm text-muted-foreground">(.docx, .pdf, .txt, .md)</p>
                  <span className="mt-4 flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-brand text-brand-foreground shadow-brand"><Plus className="h-5 w-5" /></span>
                </div>
              </motion.div>
              {[...TPLS, ...custom.map((n) => ({ name: n.name, tag: "Custom", accent: "bg-brand" }))].map((t) => (
                <motion.div key={t.name} variants={rise}>
                  <Tilt className={`group h-full rounded-lg border bg-card p-4 shadow-card transition-shadow hover:shadow-brand ${active === t.name ? "border-brand" : "border-border"}`}>
                    <div className="relative"><MiniSheet accent={t.accent} /><MoreVertical className="absolute right-1 top-1 h-4 w-4 text-paper-muted" /></div>
                    <p className="mt-3 font-bold">{t.name}</p><p className="text-xs text-brand">{t.tag}</p>
                    <MotionButton variant="unstyled" size="unstyled" {...press} onClick={() => { setActive(t.name); toast.success(`${t.name} is now your template`); }} className="shimmer mt-3 w-full rounded-lg bg-gradient-brand py-2 text-sm font-semibold text-brand-foreground">{active === t.name ? "In Use âœ“" : "Use Template"}</MotionButton>
                  </Tilt>
                </motion.div>
              ))}
            </motion.div>
          )}
          {tab !== "Templates" && (
            <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(tab === "Branding Assets" ? [["Company Logo", "logo"], ["Company Stamp", "stamp"]] : [["Company Stamp", "stamp"], ["Authorized Signature", "signature"]]).map(([l, k]) => <motion.div key={l} variants={rise}><AssetCard label={l ?? "Asset"} kind={k === "stamp" ? "stamp" : k === "signature" ? "signature" : "logo"} /></motion.div>)}
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
      <h2 className="mb-4 mt-7 flex items-center gap-2 font-bold"><span className="h-2.5 w-2.5 rounded-full bg-brand" />Branding Assets</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AssetCard label="Company Logo" kind="logo" />
        <AssetCard label="Company Stamp" kind="stamp" />
        <AssetCard label="Authorized Signature" kind="signature" />
        <MotionButton variant="unstyled" size="unstyled" onClick={() => toast("More asset types coming soon")} className="flex min-h-40 flex-col items-center justify-center rounded-lg border-2 border-dashed border-border text-sm text-muted-foreground hover:border-brand hover:text-brand"><Plus className="h-5 w-5" />Add More</MotionButton>
      </div>
      <EnterpriseTemplateEditor open={editorOpen} template={editTemplate} onClose={() => { setEditorOpen(false); setEditTemplate(undefined); }} onSave={saveTemplate} />
    </>
  );
}


