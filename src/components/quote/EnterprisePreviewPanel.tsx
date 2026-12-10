import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Download, FileCheck2, FileText, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import type { DocxTemplateInfo } from "@/lib/docx-template";
import type { EnterpriseTemplate } from "@/lib/enterprise-template";
import type { LineItem } from "@/lib/quote-data";
import type { ProposalDocument, TaxMode } from "@/lib/proposal-schema";
import { mergeBoqIntoClientPdf } from "@/lib/pdf-template-editor";
import { downloadBlob } from "@/lib/docx-template";
import { EnterpriseProposal } from "./proposal/EnterpriseProposal";
import { MotionButton, press } from "./motion";

type Tab = "Preview" | "Data Preview" | "Activity Log";
const tabs: Tab[] = ["Preview", "Data Preview", "Activity Log"];
type Props = {
  document: ProposalDocument;
  items: LineItem[];
  template: EnterpriseTemplate;
  customTemplate?: DocxTemplateInfo | null;
  tab: Tab;
  log: string[];
  done: boolean;
  onTabChange: (tab: Tab) => void;
  onItemsChange: (items: LineItem[]) => void;
  onTaxModeChange: (mode: TaxMode) => void;
  onTaxRateChange: (rate: number) => void;
  onDownloadWord: () => void;
};

export function EnterprisePreviewPanel({
  document: proposal,
  items,
  template,
  customTemplate,
  tab,
  log,
  done,
  onTabChange,
  onItemsChange,
  onTaxModeChange,
  onTaxRateChange,
  onDownloadWord,
}: Props) {
  const [mergedPdf, setMergedPdf] = useState<{ blob: Blob; url: string } | null>(null);
  const isPdfTemplate = Boolean(customTemplate?.file && /\.pdf$/i.test(customTemplate.fileName));

  useEffect(() => {
    let active = true;
    let currentUrl = "";
    if (!customTemplate?.file || !isPdfTemplate) {
      setMergedPdf(null);
      return;
    }
    void mergeBoqIntoClientPdf(customTemplate.file, proposal)
      .then((res) => {
        if (!active) {
          URL.revokeObjectURL(res.url);
          return;
        }
        currentUrl = res.url;
        setMergedPdf(res);
      })
      .catch(() => setMergedPdf(null));
    return () => {
      active = false;
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [customTemplate, isPdfTemplate, proposal]);

  const editRow = (id: number, key: "description" | "qty" | "unitPrice", value: string) =>
    onItemsChange(items.map((item) => (item.id === id ? { ...item, [key]: key === "description" ? value : Number(value) || 0 } : item)));

  const handleDownloadPdf = () => {
    if (isPdfTemplate && mergedPdf) {
      const outName = customTemplate!.fileName.replace(/\.pdf$/i, "") + "-Updated.pdf";
      downloadBlob(mergedPdf.blob, outName);
      toast.success(`Downloaded ${outName}`);
      return;
    }
    if (!items.length && !done) {
      toast.error("Please upload your Excel/CSV BOQ or click 'Generate Proposal' first.");
      return;
    }
    onTabChange("Preview");
    setTimeout(() => window.print(), 150);
  };

  const handleDownloadWord = () => {
    if (!items.length && !done) {
      toast.error("Please upload your Excel/CSV BOQ or click 'Generate Proposal' first.");
      return;
    }
    onDownloadWord();
  };

  return (
    <div className="min-w-0 rounded-xl border border-border bg-card p-3.5 shadow-card">
      {/* Compact 1-line status strip so the document preview starts immediately above the fold */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface/70 px-3 py-2 text-xs">
        <div className="flex min-w-0 items-center gap-2 font-semibold text-foreground">
          {customTemplate ? (
            <>
              <FileCheck2 className="h-4 w-4 shrink-0 text-brand" />
              <span className="truncate">{customTemplate.fileName}</span>
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4 shrink-0 text-success" />
              <span>Standard Proposal Layout</span>
            </>
          )}
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
            {items.length} items · ₹{proposal.commercials.grandTotal.toLocaleString("en-IN")}
          </span>
        </div>
      </div>

      {/* Tabs + Both Download Buttons cleanly aligned without overflowing */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
        <div className="flex gap-1">
          {tabs.map((item) => (
            <MotionButton
              key={item}
              variant="unstyled"
              size="unstyled"
              onClick={() => onTabChange(item)}
              className={`relative px-2.5 py-1.5 text-xs font-semibold ${tab === item ? "text-brand" : "text-muted-foreground hover:text-foreground"}`}
            >
              {item}
              {tab === item && <motion.span layoutId="enterprise-tab" className="absolute inset-x-0 -bottom-2.5 h-0.5 rounded-full bg-brand" />}
            </MotionButton>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <MotionButton
            variant="unstyled"
            size="unstyled"
            {...press}
            onClick={handleDownloadPdf}
            className="shimmer flex items-center gap-1.5 rounded-lg bg-gradient-brand px-3.5 py-1.5 text-xs font-semibold text-brand-foreground shadow-brand"
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </MotionButton>
          <MotionButton
            variant="unstyled"
            size="unstyled"
            onClick={handleDownloadWord}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <FileText className="h-3.5 w-3.5 text-brand" />
            Word (.docx)
          </MotionButton>
        </div>
      </div>

      {/* Document Preview Area Immediately Visible */}
      <div className="mt-3 min-h-[560px] rounded-lg bg-surface p-2.5">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab + (mergedPdf?.url ?? "default")}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.12 }}
          >
            {tab === "Preview" &&
              (isPdfTemplate && mergedPdf ? (
                <iframe
                  src={mergedPdf.url}
                  title={customTemplate?.fileName ?? "Updated Client PDF"}
                  className="h-[680px] w-full rounded-lg border border-border bg-white shadow-xs"
                />
              ) : (
                <EnterpriseProposal document={proposal} template={template} />
              ))}
            {tab === "Data Preview" && (
              <DataTable
                proposal={proposal}
                items={items}
                editRow={editRow}
                onTaxModeChange={onTaxModeChange}
                onTaxRateChange={onTaxRateChange}
              />
            )}
            {tab === "Activity Log" && (
              <ul className="space-y-2">
                {log.map((entry, index) => (
                  <li key={`${entry}-${index}`} className="rounded-lg bg-card p-3 text-xs shadow-xs">
                    <AlertTriangle className="mr-2 inline h-3.5 w-3.5 text-brand" />
                    {entry}
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function DataTable({
  proposal,
  items,
  editRow,
  onTaxModeChange,
  onTaxRateChange,
}: {
  proposal: ProposalDocument;
  items: LineItem[];
  editRow: (id: number, key: "description" | "qty" | "unitPrice", value: string) => void;
  onTaxModeChange: (mode: TaxMode) => void;
  onTaxRateChange: (rate: number) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <div className="flex flex-wrap items-center gap-3 border-b border-border p-3 text-xs">
        <label className="font-semibold">
          Tax mode
          <select
            value={proposal.commercials.taxMode}
            onChange={(event) => onTaxModeChange(event.target.value as TaxMode)}
            className="ml-2 rounded border border-input bg-background px-2 py-1"
          >
            <option value="IGST">IGST</option>
            <option value="CGST_SGST">CGST + SGST</option>
          </select>
        </label>
        <label className="font-semibold">
          Rate %
          <input
            type="number"
            min={0}
            max={28}
            step={0.1}
            value={proposal.commercials.taxRate * 100}
            onChange={(event) => onTaxRateChange(Math.min(0.28, Math.max(0, Number(event.target.value) / 100 || 0)))}
            className="ml-2 w-20 rounded border border-input bg-background px-2 py-1"
          />
        </label>
        <span className="ml-auto font-semibold">Grand total ₹{proposal.commercials.grandTotal.toLocaleString("en-IN")}</span>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-muted text-left">
          <tr>
            <th className="p-2">#</th>
            <th className="p-2">Description</th>
            <th className="p-2">Qty</th>
            <th className="p-2">Unit Rate</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={item.id} className="border-t border-border">
              <td className="p-2">{index + 1}</td>
              <td className="p-1">
                <input
                  value={item.description}
                  onChange={(event) => editRow(item.id, "description", event.target.value)}
                  className="w-full rounded bg-transparent px-2 py-1 focus:bg-surface"
                />
              </td>
              <td className="p-1">
                <input
                  type="number"
                  min={0}
                  value={item.qty}
                  onChange={(event) => editRow(item.id, "qty", event.target.value)}
                  className="w-20 rounded bg-transparent px-2 py-1 focus:bg-surface"
                />
              </td>
              <td className="p-1">
                <input
                  type="number"
                  min={0}
                  value={item.unitPrice}
                  onChange={(event) => editRow(item.id, "unitPrice", event.target.value)}
                  className="w-28 rounded bg-transparent px-2 py-1 focus:bg-surface"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

