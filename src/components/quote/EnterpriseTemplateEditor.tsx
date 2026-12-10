import { useEffect, useRef, useState } from "react";
import { FileText, Save, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { extractTemplateSections, type EnterpriseTemplate } from "@/lib/enterprise-template";
import { MotionButton, press } from "./motion";

type Draft = Pick<EnterpriseTemplate, "id" | "name" | "sourceFile" | "companyOverview" | "sla" | "terms">;
const blank: Draft = { id: "", name: "My Enterprise Template", companyOverview: "", sla: "", terms: "" };

export function EnterpriseTemplateEditor({ open, template, onClose, onSave }: { open: boolean; template?: EnterpriseTemplate | undefined; onClose: () => void; onSave: (template: EnterpriseTemplate) => void }) {
  const [draft, setDraft] = useState<Draft>(template ?? blank);
  const [reading, setReading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) setDraft(template ?? blank); }, [open, template]);
  if (!open) return null;
  const update = (key: keyof Draft, value: string) => setDraft((current) => ({ ...current, [key]: value }));
  const importFile = async (file?: File) => {
    if (!file) return;
    if (!/\.(docx|pdf|txt|md)$/i.test(file.name)) { toast.error("Upload a .docx, .pdf, .txt or .md template"); return; }
    setReading(true);
    try { const extracted = await extractTemplateSections(file); setDraft((current) => ({ ...current, ...extracted, id: current.id })); toast.success("Template text imported — review and save the sections"); }
    catch { toast.error("This template could not be read. You can still enter the sections manually."); }
    finally { setReading(false); }
  };
  const save = () => {
    if (!draft.name.trim()) { toast.error("Give this template a name"); return; }
    onSave({ ...draft, name: draft.name.trim(), id: draft.id.startsWith("custom-") ? draft.id : `custom-${Date.now()}`, createdAt: new Date().toISOString() });
    toast.success(`${draft.name.trim()} saved to your templates`); onClose();
  };
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Edit enterprise template"><div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-border bg-background p-5 shadow-2xl sm:rounded-2xl sm:p-6">
    <div className="flex items-start justify-between gap-4"><div><p className="flex items-center gap-2 text-sm font-bold text-brand"><FileText className="h-4 w-4" />Enterprise proposal template</p><h2 className="mt-1 text-xl font-extrabold">Upload or customize your boilerplate</h2><p className="mt-1 text-sm text-muted-foreground">Import a reference file to prefill the sections, then edit them before saving.</p></div><MotionButton variant="unstyled" size="unstyled" aria-label="Close template editor" onClick={onClose} className="rounded-lg p-2 hover:bg-muted"><X className="h-5 w-5" /></MotionButton></div>
    <div className="mt-5 grid gap-4"><label className="grid gap-1.5 text-sm font-semibold">Template name<input value={draft.name} onChange={(event) => update("name", event.target.value)} className="rounded-lg border border-input bg-surface px-3 py-2 font-normal outline-hidden focus:ring-2 focus:ring-brand/30" /></label>
      <div className="rounded-xl border border-dashed border-brand/50 bg-brand-soft/30 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-bold">Reference proposal file</p><p className="mt-1 text-xs text-muted-foreground">Supported: .docx, .pdf, .txt, .md · imported text stays in your browser</p>{draft.sourceFile && <p className="mt-1 text-xs font-semibold text-brand">Imported: {draft.sourceFile}</p>}</div><MotionButton variant="unstyled" size="unstyled" {...press} disabled={reading} onClick={() => input.current?.click()} className="flex items-center gap-2 rounded-lg bg-gradient-brand px-3 py-2 text-sm font-semibold text-brand-foreground shadow-brand"><Upload className="h-4 w-4" />{reading ? "Reading…" : "Upload reference"}</MotionButton></div><input ref={input} type="file" accept=".docx,.pdf,.txt,.md" hidden onChange={(event) => { void importFile(event.target.files?.[0]); event.target.value = ""; }} /></div>
      <label className="grid gap-1.5 text-sm font-semibold">Company Overview<textarea rows={5} value={draft.companyOverview} onChange={(event) => update("companyOverview", event.target.value)} className="resize-y rounded-lg border border-input bg-surface px-3 py-2 font-normal outline-hidden focus:ring-2 focus:ring-brand/30" /></label><label className="grid gap-1.5 text-sm font-semibold">SLA &amp; Support boilerplate<textarea rows={5} value={draft.sla} onChange={(event) => update("sla", event.target.value)} className="resize-y rounded-lg border border-input bg-surface px-3 py-2 font-normal outline-hidden focus:ring-2 focus:ring-brand/30" /></label><label className="grid gap-1.5 text-sm font-semibold">Terms &amp; Conditions<textarea rows={7} value={draft.terms} onChange={(event) => update("terms", event.target.value)} className="resize-y rounded-lg border border-input bg-surface px-3 py-2 font-normal outline-hidden focus:ring-2 focus:ring-brand/30" /></label>
    </div><div className="mt-5 flex justify-end gap-2 border-t border-border pt-4"><MotionButton variant="unstyled" size="unstyled" onClick={onClose} className="rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:bg-muted">Cancel</MotionButton><MotionButton variant="unstyled" size="unstyled" {...press} onClick={save} className="flex items-center gap-2 rounded-lg bg-gradient-brand px-4 py-2 text-sm font-semibold text-brand-foreground shadow-brand"><Save className="h-4 w-4" />Save template</MotionButton></div>
  </div></div>;
}
