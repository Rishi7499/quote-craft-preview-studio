import { useRef, useState } from "react";
import { ChevronDown, ChevronUp, CloudUpload, FileSpreadsheet, FileText, Loader2, Sparkles, Upload, X } from "lucide-react";
import { toast } from "sonner";
import type { EnterpriseTemplate } from "@/lib/enterprise-template";
import type { ProposalMeta } from "@/lib/proposal-boilerplate";
import { inspectDocxTemplate, type DocxTemplateInfo } from "@/lib/docx-template";
import { INVALID_BOQ_FORMAT_ERROR, parseBoqFile } from "@/lib/boq-parser";
import type { LineItem } from "@/lib/quote-data";
import { downloadSampleBoq } from "@/lib/sample-boq";
import { ENTERPRISE_TEMPLATE_KEY, fileToDataUrl, saveStoredTemplate } from "@/lib/template-storage";
import { MotionButton, press } from "./motion";

type Props = {
  inferredFields?: { clientInferred?: boolean; titleInferred?: boolean };
  meta: ProposalMeta;
  scope: string;
  file: File | null;
  wordTemplate: DocxTemplateInfo | null;
  templates: EnterpriseTemplate[];
  templateId: string;
  running: boolean;
  onMetaChange: (key: keyof ProposalMeta, value: string) => void;
  onScopeChange: (value: string) => void;
  onItemsChange: (items: LineItem[]) => void;
  onFileChange: (file: File | null) => void;
  onWordTemplateChange: (info: DocxTemplateInfo | null) => void;
  onTemplateChange: (id: string) => void;
  onGenerate: () => void;
  onEditTemplate: (template?: EnterpriseTemplate) => void;
  onDownloadStarter: () => void;
};

export function EnterpriseFormPanel({
  meta,
  scope,
  file,
  wordTemplate,
  running,
  onMetaChange,
  onScopeChange,
  onItemsChange,
  onFileChange,
  onWordTemplateChange,
  onGenerate,
  onDownloadStarter,
}: Props) {
  const [drag, setDrag] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [boqCount, setBoqCount] = useState(0);
  const boqInputRef = useRef<HTMLInputElement>(null);
  const tplInputRef = useRef<HTMLInputElement>(null);

  const handleBoqSelect = async (selected?: File) => {
    if (!selected) return;
    if (!/\.(xlsx|xls|csv)$/i.test(selected.name)) {
      toast.error("Please upload an .xlsx, .xls or .csv file");
      return;
    }
    try {
      const parsed = await parseBoqFile(selected);
      onFileChange(selected);
      onItemsChange(parsed.items);
      setBoqCount(parsed.items.length);
      toast.success(`${parsed.items.length} BOQ items loaded`);
    } catch (error) {
      onFileChange(null);
      onItemsChange([]);
      setBoqCount(0);
      toast.error(error instanceof Error ? error.message : INVALID_BOQ_FORMAT_ERROR);
    }
  };

  const handleTemplateSelect = async (selected?: File) => {
    if (!selected) return;
    try {
      const info = await inspectDocxTemplate(selected);
      onWordTemplateChange(info);
      void fileToDataUrl(selected).then((dataUrl) =>
        saveStoredTemplate(ENTERPRISE_TEMPLATE_KEY, {
          fileName: selected.name,
          uploadedAt: new Date().toISOString(),
          valid: true,
          placeholders: info.placeholders,
          dataUrl,
          mimeType: selected.type,
        }),
      );
      toast.success(`Template "${selected.name}" loaded`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load template");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDrag(false);
    const dropped = e.dataTransfer.files[0];
    if (!dropped) return;
    if (/\.(pdf|docx)$/i.test(dropped.name)) {
      void handleTemplateSelect(dropped);
    } else {
      void handleBoqSelect(dropped);
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4 shadow-card">
      {/* STEP 1: Compact Template Upload */}
      <div className="rounded-lg border border-border bg-surface/60 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
              <FileText className="h-3.5 w-3.5 shrink-0 text-brand" />
              <span>1. Proposal Template</span>
            </p>
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
              {wordTemplate ? wordTemplate.fileName : "Upload client PDF, Word (.docx), or Excel"}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {wordTemplate && (
              <button
                type="button"
                onClick={() => onWordTemplateChange(null)}
                title="Remove template"
                className="rounded-md border border-border bg-background p-1.5 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => tplInputRef.current?.click()}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Upload className="h-3.5 w-3.5" />
              {wordTemplate ? "Change" : "Upload"}
            </button>
          </div>
        </div>
        {!wordTemplate && (
          <button
            type="button"
            onClick={onDownloadStarter}
            className="mt-1.5 text-[11px] font-medium text-brand hover:underline"
          >
            Download sample template (.docx)
          </button>
        )}
        <input
          ref={tplInputRef}
          type="file"
          accept=".docx,.xlsx,.xls,.pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            void handleTemplateSelect(f);
          }}
        />
      </div>

      {/* STEP 2: Compact Excel / CSV BOQ Upload */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-xs font-bold text-foreground">2. Excel / CSV BOQ Data</span>
          <button type="button" onClick={downloadSampleBoq} className="text-[11px] font-medium text-brand hover:underline">
            Sample BOQ (.csv)
          </button>
        </div>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center rounded-lg border-2 border-dashed px-3 py-4 text-center transition-colors ${
            drag ? "border-brand bg-brand-soft" : "border-border bg-surface/40"
          }`}
        >
          {file ? (
            <div className="flex w-full items-center justify-between gap-2 rounded-md bg-background px-3 py-2 text-xs font-semibold shadow-xs">
              <span className="flex items-center gap-1.5 truncate">
                <FileSpreadsheet className="h-4 w-4 shrink-0 text-success" />
                <span className="truncate">{file.name}</span>
                {boqCount > 0 && <span className="text-muted-foreground">({boqCount} items)</span>}
              </span>
              <button
                type="button"
                onClick={() => {
                  onFileChange(null);
                  onItemsChange([]);
                  setBoqCount(0);
                }}
                className="rounded p-0.5 hover:bg-muted"
              >
                <X className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            </div>
          ) : (
            <>
              <CloudUpload className="h-7 w-7 text-brand" />
              <p className="mt-1 text-xs font-medium text-foreground">Drop Excel/CSV BOQ here</p>
              <button
                type="button"
                onClick={() => boqInputRef.current?.click()}
                className="mt-2 cursor-pointer rounded-lg bg-gradient-brand px-4 py-1.5 text-xs font-semibold text-brand-foreground shadow-brand"
              >
                Browse BOQ
              </button>
            </>
          )}
          <input
            ref={boqInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              void handleBoqSelect(f);
            }}
          />
        </div>
      </div>

      {/* STEP 3: Simple Company & Client Inputs */}
      <div className="space-y-2.5 border-t border-border pt-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-foreground">3. Client &amp; Company Details</span>
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
          >
            {moreOpen ? "Less" : "More options"}
            {moreOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-muted-foreground">Your Company</label>
            <input
              type="text"
              value={meta.companyName}
              onChange={(e) => onMetaChange("companyName", e.target.value)}
              placeholder="Company name"
              className="w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-brand/30"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-muted-foreground">Client Name</label>
            <input
              type="text"
              value={meta.clientName}
              onChange={(e) => onMetaChange("clientName", e.target.value)}
              placeholder="Client organization"
              className="w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-brand/30"
            />
          </div>
        </div>

        {moreOpen && (
          <div className="space-y-2 pt-1">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-muted-foreground">Project Title</label>
                <input
                  type="text"
                  value={meta.projectTitle}
                  onChange={(e) => onMetaChange("projectTitle", e.target.value)}
                  placeholder="Proposal title"
                  className="w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-muted-foreground">Ref No</label>
                <input
                  type="text"
                  value={meta.proposalRef}
                  onChange={(e) => onMetaChange("proposalRef", e.target.value)}
                  placeholder="REF-2026-01"
                  className="w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-muted-foreground">Quick Brief (Optional)</label>
              <textarea
                rows={2}
                value={scope}
                onChange={(e) => onScopeChange(e.target.value)}
                placeholder="Short project requirement or notes..."
                className="w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs"
              />
            </div>
          </div>
        )}
      </div>

      {/* STEP 4: Primary Action */}
      <MotionButton
        variant="unstyled"
        size="unstyled"
        {...press}
        onClick={onGenerate}
        disabled={running}
        className="shimmer flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand py-2.5 text-sm font-bold text-brand-foreground shadow-brand disabled:opacity-80"
      >
        {running ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Generate Proposal <Sparkles className="h-4 w-4" />
      </MotionButton>
    </div>
  );
}

