import { useEffect, useState } from "react";
import { FileCheck2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { MotionButton } from "./motion";
import { createQuotationStarterDocx, inspectQuotationTemplate, type QuotationTemplateInfo } from "@/lib/quotation-template";
import { createBrandedStarterDocx, inspectDocxTemplate, type DocxTemplateInfo, downloadBlob } from "@/lib/docx-template";
import { ENTERPRISE_TEMPLATE_KEY, QUOTATION_TEMPLATE_KEY, fileToDataUrl, loadStoredTemplate, removeStoredTemplate, saveStoredTemplate } from "@/lib/template-storage";

function TemplateCard({ kind }: { kind: "quotation" | "enterprise" }) {
  const quotation = kind === "quotation";
  const [fileName, setFileName] = useState<string | null>(null);
  const [valid, setValid] = useState(false);
  const [inputKey, setInputKey] = useState(0);
  const key = quotation ? QUOTATION_TEMPLATE_KEY : ENTERPRISE_TEMPLATE_KEY;
  useEffect(() => { const stored = loadStoredTemplate(key); if (stored) { setFileName(stored.fileName); setValid(stored.valid); } }, [key]);
  const upload = async (file?: File) => {
    if (!file) return;
    try {
      const info = quotation ? await inspectQuotationTemplate(file) : await inspectDocxTemplate(file);
      const errors = [...info.unsupportedPlaceholders.map((tag) => `Unsupported {{${tag}}}`), ...info.missingPlaceholders.map((tag) => `Missing {{${tag}}}`)];
      if (errors.length) throw new Error(errors.join("; "));
      saveStoredTemplate(key, { fileName: file.name, uploadedAt: new Date().toISOString(), valid: true, placeholders: info.placeholders, dataUrl: await fileToDataUrl(file), mimeType: file.type });
      setFileName(file.name); setValid(true); toast.success(`${file.name} validated for ${quotation ? "quotation" : "enterprise proposal"}`);
    } catch (error) { setFileName(null); setValid(false); toast.error(error instanceof Error ? error.message : "Template validation failed."); }
  };
  const downloadStarter = async () => {
    const blob = quotation ? await createQuotationStarterDocx() : await createBrandedStarterDocx();
    downloadBlob(blob, quotation ? "Sample_Quotation_Template.docx" : "Sample_Proposal_Template.docx");
  };
  const remove = () => { removeStoredTemplate(key); setFileName(null); setValid(false); setInputKey((value) => value + 1); toast.success(`${quotation ? "Quotation" : "Enterprise proposal"} template removed`); };
  return <article className="rounded-xl border border-border bg-card p-4 shadow-card"><div className="flex items-start justify-between gap-3"><div><h2 className="font-bold">{quotation ? "Quotation Template (Word, Excel, or PDF)" : "Enterprise Proposal Template (Word, Excel, or PDF)"}</h2><p className="mt-1 text-xs text-muted-foreground">{fileName ?? "No custom template uploaded; default branded template is active."}</p></div><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${valid ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"}`}>{valid ? "Validated" : "Default active"}</span></div><div className="mt-4 flex flex-wrap gap-2"><MotionButton variant="unstyled" size="unstyled" onClick={() => document.getElementById(`${kind}-template-upload`)?.click()} className="flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white"><Upload className="h-3.5 w-3.5" />Upload / Replace</MotionButton><MotionButton variant="unstyled" size="unstyled" onClick={() => void downloadStarter()} className="flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold"><FileCheck2 className="h-3.5 w-3.5" />Download Sample {quotation ? "Quotation" : "Proposal"} Template (.docx)</MotionButton>{fileName && <MotionButton variant="unstyled" size="unstyled" onClick={remove} className="flex items-center gap-1 rounded-lg border border-destructive/30 px-3 py-2 text-xs font-semibold text-destructive"><Trash2 className="h-3.5 w-3.5" />Remove</MotionButton>}</div><input key={inputKey} id={`${kind}-template-upload`} type="file" accept=".docx,.xlsx,.xls,.pdf" hidden onChange={(event) => { void upload(event.target.files?.[0]); event.target.value = ""; }} /></article>;
}

export function TemplateManagementCards() {
  return <div className="mb-5 grid gap-4 lg:grid-cols-2"><TemplateCard kind="quotation" /><TemplateCard kind="enterprise" /></div>;
}


