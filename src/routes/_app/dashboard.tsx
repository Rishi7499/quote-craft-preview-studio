import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { CloudUpload, Download, FileSpreadsheet, FileText, Loader2, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/quote/AppShell";
import { DocumentModeToggle, type DocumentMode } from "@/components/quote/DocumentModeToggle";
import { EnterpriseWorkflow } from "@/components/quote/EnterpriseWorkflow";
import { QuotationSheet } from "@/components/quote/QuotationSheet";
import { SlidingTabs } from "@/components/quote/SlidingTabs";
import { MotionButton, press } from "@/components/quote/motion";
import { ProcessingCard } from "@/components/quote/ProcessingCard";
import { defaultProposalMeta, type ProposalMeta } from "@/lib/proposal-boilerplate";
import { INVALID_BOQ_FORMAT_ERROR, parseBoqFile } from "@/lib/boq-parser";
import { buildQuotationDocument, canExportQuotation, INVALID_QUOTATION_ERROR } from "@/lib/quotation-document";
import type { QuotationDocument } from "@/lib/quotation-schema";
import { createQuotationStarterDocx, fillQuotationDocxTemplate, inspectQuotationTemplate, type QuotationTemplateInfo } from "@/lib/quotation-template";
import { downloadBlob } from "@/lib/docx-template";
import { mergeBoqIntoClientPdf } from "@/lib/pdf-template-editor";
import { downloadSampleBoq } from "@/lib/sample-boq";
import { type LineItem } from "@/lib/quote-data";
import { QUOTATION_TEMPLATE_KEY, fileToDataUrl, loadStoredTemplate, saveStoredTemplate, storedTemplateToFile } from "@/lib/template-storage";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — QuoteAI" },
      { name: "description", content: "Upload data and generate AI quotations." },
    ],
  }),
  component: Dashboard,
});

const TABS = ["Preview", "Data Preview", "Activity Log"] as const;

function Dashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const [pct, setPct] = useState(0);
  const [status, setStatus] = useState<"idle" | "running" | "done">("idle");
  const [tab, setTab] = useState<(typeof TABS)[number]>("Preview");
  const [items, setItems] = useState<LineItem[]>([]);
  const [quotation, setQuotation] = useState<QuotationDocument | null>(null);
  const [quotationTemplate, setQuotationTemplate] = useState<QuotationTemplateInfo | null>(null);
  const [mergedQuotationPdf, setMergedQuotationPdf] = useState<{ blob: Blob; url: string } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mode, setMode] = useState<DocumentMode>("Single-Page Quotation");
  const [meta, setMeta] = useState<ProposalMeta>(defaultProposalMeta);
  const [log, setLog] = useState<string[]>(["Workspace ready"]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tplInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!quotation || !items.length) return;
    try {
      setQuotation(buildQuotationDocument(quotation.meta, items));
    } catch {
      setQuotation(null);
    }
  }, [items]);

  useEffect(() => {
    const stored = loadStoredTemplate(QUOTATION_TEMPLATE_KEY);
    const savedFile = stored ? storedTemplateToFile(stored) : null;
    if (!savedFile) return;
    void inspectQuotationTemplate(savedFile).then(setQuotationTemplate).catch(() => undefined);
  }, []);

  const isPdfQuotationTpl = Boolean(quotationTemplate?.file && /\.pdf$/i.test(quotationTemplate.fileName));

  useEffect(() => {
    let active = true;
    let currentUrl = "";
    if (!quotationTemplate?.file || !isPdfQuotationTpl) {
      setMergedQuotationPdf(null);
      return;
    }
    const activeDoc =
      quotation ??
      buildQuotationDocument(
        {
          companyName: meta.companyName,
          clientName: meta.clientName,
          quotationNo: `QTN-${new Date().getFullYear()}-DRAFT`,
          date: new Date().toISOString().slice(0, 10),
        },
        items,
      );
    const sub = activeDoc ? activeDoc.commercials.subtotal : items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
    const tax = activeDoc ? activeDoc.commercials.taxAmount : Math.round(sub * 0.18);
    const grand = activeDoc ? activeDoc.commercials.grandTotal : sub + tax;
    const pseudoProposal = {
      meta: {
        companyName: activeDoc?.meta.companyName ?? meta.companyName,
        clientName: (activeDoc?.meta.clientName || meta.clientName) || "Valued Client",
        projectTitle: quotationTemplate.fileName.replace(/\.[^.]+$/, ""),
        proposalRef: activeDoc?.meta.quotationNo ?? `QTN-${new Date().getFullYear()}-DRAFT`,
        date: activeDoc?.meta.date ?? new Date().toISOString().slice(0, 10),
        validityDays: activeDoc?.meta.validityDays ?? 30,
      },
      commercials: {
        items: (activeDoc?.commercials.items ?? items.map((it) => ({
          description: it.description,
          quantity: it.qty,
          unitPrice: it.unitPrice,
          total: it.qty * it.unitPrice,
        }))).map((it) => ({
          description: it.description,
          quantity: it.quantity,
          unit: "Nos",
          unitPrice: it.unitPrice,
          total: it.total,
        })),
        subtotal: sub,
        taxMode: "IGST" as const,
        taxRate: 0.18,
        taxAmount: tax,
        grandTotal: grand,
      },
    } as never;

    void mergeBoqIntoClientPdf(quotationTemplate.file, pseudoProposal)
      .then((res) => {
        if (!active) {
          URL.revokeObjectURL(res.url);
          return;
        }
        currentUrl = res.url;
        setMergedQuotationPdf(res);
      })
      .catch(() => setMergedQuotationPdf(null));

    return () => {
      active = false;
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [quotationTemplate, isPdfQuotationTpl, quotation, items, meta.companyName, meta.clientName]);

  if (mode !== "Single-Page Quotation") {
    return <EnterpriseWorkflow mode={mode} onModeChange={setMode} />;
  }

  const handleBoqUpload = async (selectedFile?: File) => {
    if (!selectedFile) return;
    setStatus("idle");
    setPct(0);
    if (!/\.(xlsx|xls|csv)$/i.test(selectedFile.name)) {
      toast.error("Please upload an .xlsx, .xls or .csv file");
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error("File is larger than 10MB");
      return;
    }
    try {
      const parsed = await parseBoqFile(selectedFile);
      setFile(selectedFile);
      setItems(parsed.items);
      setQuotation(null);
      setLog((l) => [`Uploaded ${selectedFile.name} (${parsed.items.length} items)`, ...l]);
      toast.success(parsed.warning ?? `${parsed.items.length} BOQ items ready — click Generate Quotation`);
    } catch (error) {
      setFile(null);
      setItems([]);
      setQuotation(null);
      toast.error(error instanceof Error ? error.message : INVALID_BOQ_FORMAT_ERROR);
    }
  };

  const handleTemplateUpload = async (selectedFile?: File) => {
    if (!selectedFile) return;
    try {
      const info = await inspectQuotationTemplate(selectedFile);
      setQuotationTemplate(info);
      void fileToDataUrl(selectedFile).then((dataUrl) =>
        saveStoredTemplate(QUOTATION_TEMPLATE_KEY, {
          fileName: selectedFile.name,
          uploadedAt: new Date().toISOString(),
          valid: true,
          placeholders: info.placeholders,
          dataUrl,
          mimeType: selectedFile.type,
        }),
      );
      toast.success(`${info.fileName} loaded`);
    } catch (error) {
      setQuotationTemplate(null);
      toast.error(error instanceof Error ? error.message : "Template could not be loaded.");
    }
  };

  const generate = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setStatus("running");
    setPct(20);
    setTab("Preview");
    try {
      if (!items.length) throw new Error(INVALID_QUOTATION_ERROR);
      setPct(55);
      const next = buildQuotationDocument(
        {
          companyName: meta.companyName,
          clientName: meta.clientName,
          quotationNo: `QTN-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
          date: new Date().toISOString().slice(0, 10),
        },
        items,
      );
      if (!next) throw new Error(INVALID_QUOTATION_ERROR);
      setQuotation(next);
      setLog((l) => [`Quotation ${next.meta.quotationNo} generated${file ? ` from ${file.name}` : ""}`, ...l]);
      setPct(100);
      setStatus("done");
      toast.success("Quotation generated");
    } catch (error) {
      setStatus("idle");
      setPct(0);
      setQuotation(null);
      toast.error(error instanceof Error ? error.message : "Quotation generation failed.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadQuotationWord = async () => {
    if (!canExportQuotation(quotation)) {
      toast.error(INVALID_QUOTATION_ERROR);
      return;
    }
    try {
      const starter =
        quotationTemplate?.file && /\.docx$/i.test(quotationTemplate.file.name)
          ? quotationTemplate.file
          : new File([await createQuotationStarterDocx()], "QuoteAI-Quotation.docx", {
              type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            });
      const blob = await fillQuotationDocxTemplate(starter, quotation);
      downloadBlob(blob, `${quotation.meta.quotationNo}.docx`);
      toast.success("Quotation Word document downloaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Quotation Word export failed.");
    }
  };

  const downloadQuotationPdf = () => {
    if (isPdfQuotationTpl && mergedQuotationPdf) {
      const outName = quotationTemplate!.fileName.replace(/\.pdf$/i, "") + "-Updated.pdf";
      downloadBlob(mergedQuotationPdf.blob, outName);
      toast.success(`Downloaded ${outName}`);
      return;
    }
    if (!items.length && !canExportQuotation(quotation)) {
      toast.error(INVALID_QUOTATION_ERROR);
      return;
    }
    window.print();
  };

  const downloadQuotationStarter = async () => {
    try {
      downloadBlob(await createQuotationStarterDocx(), "Sample_Quotation_Template.docx");
      toast.success("Sample quotation template downloaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create quotation template.");
    }
  };

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Generate professional quotations with the power of AI" />
      <DocumentModeToggle value={mode} onChange={setMode} />
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] xl:grid-cols-[minmax(300px,4fr)_minmax(0,6fr)]">
        <div className="space-y-4">
          <motion.div className="rounded-lg border border-border bg-card p-4 shadow-card" whileHover={{ y: -2 }}>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                void handleBoqUpload(e.dataTransfer.files[0]);
              }}
              className={`relative flex flex-col items-center rounded-lg px-4 py-5 text-center transition-colors ${
                drag ? "dash-border bg-brand-soft" : "border-2 border-dashed border-border"
              }`}
            >
              <motion.div
                animate={drag ? { scale: [1, 1.15, 1] } : { y: [0, -5, 0] }}
                transition={{ duration: drag ? 0.8 : 2.4, repeat: Infinity }}
              >
                <CloudUpload className="h-10 w-10 text-brand" />
              </motion.div>

              {file ? (
                <div className="mt-3 flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm font-medium">
                  <FileSpreadsheet className="h-4 w-4 text-success" />
                  <span>{file.name} ({items.length} items)</span>
                  <button
                    type="button"
                    aria-label="Remove file"
                    onClick={() => {
                      setFile(null);
                      setItems([]);
                      setQuotation(null);
                      setStatus("idle");
                      setPct(0);
                    }}
                    className="rounded p-0.5 hover:bg-background"
                  >
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              ) : (
                <p className="mt-3 text-sm font-semibold">
                  Drag &amp; drop your Excel/CSV file here
                  <br />
                  <span className="font-normal text-muted-foreground">or</span>
                </p>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="shimmer mt-3 cursor-pointer rounded-lg bg-gradient-brand px-5 py-2 text-sm font-semibold text-brand-foreground shadow-brand"
              >
                Browse Files →
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                className="hidden"
                onChange={(e) => {
                  const chosen = e.target.files?.[0];
                  e.target.value = "";
                  void handleBoqUpload(chosen);
                }}
              />
              <input
                ref={tplInputRef}
                type="file"
                accept=".docx,.xlsx,.xls,.pdf"
                className="hidden"
                onChange={(e) => {
                  const chosen = e.target.files?.[0];
                  e.target.value = "";
                  void handleTemplateUpload(chosen);
                }}
              />

              <p className="mt-3 text-xs text-muted-foreground">Supported: .xlsx, .xls, .csv | Max size: 10MB</p>
              <button
                type="button"
                onClick={downloadSampleBoq}
                className="mt-2 cursor-pointer text-xs font-semibold text-brand hover:underline"
              >
                Download Sample IT BOQ (.csv)
              </button>
            </div>

            <div className="relative mt-4 border-t border-border pt-4">
              <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <FileText className="h-4 w-4 text-brand" />
                Quotation Template (Word, Excel, or PDF)
              </p>
              <p className="mb-2 text-xs text-muted-foreground">
                {quotationTemplate
                  ? `${quotationTemplate.fileName} · loaded`
                  : "Optional. Upload any Word (.docx), Excel (.xlsx), or PDF (.pdf) template."}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={downloadQuotationStarter}
                  className="cursor-pointer rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold"
                >
                  Download Sample Quotation (.docx)
                </button>
                <button
                  type="button"
                  onClick={() => tplInputRef.current?.click()}
                  className="cursor-pointer rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
                >
                  Upload Word / Excel / PDF
                </button>
              </div>
            </div>

                        <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-border pt-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">Your Company Name</label>
                <input
                  type="text"
                  value={meta.companyName}
                  onChange={(e) => setMeta((m) => ({ ...m, companyName: e.target.value }))}
                  placeholder="e.g. KG Technosystems LLP"
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-brand/30"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">Client Name</label>
                <input
                  type="text"
                  value={meta.clientName}
                  onChange={(e) => setMeta((m) => ({ ...m, clientName: e.target.value }))}
                  placeholder="e.g. Acme Retail Pvt Ltd"
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-brand/30"
                />
              </div>
            </div>

            <MotionButton
              variant="unstyled"
              size="unstyled"
              {...press}
              onClick={() => void generate()}
              disabled={isGenerating}
              className="shimmer mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand py-3 font-bold text-brand-foreground shadow-brand disabled:opacity-80"
            >
              {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Generate Quotation <Sparkles className="h-4 w-4" />
            </MotionButton>
          </motion.div>

          <ProcessingCard pct={pct} status={status} />
        </div>

        <div className="min-w-0 rounded-lg border border-border bg-card p-4 shadow-card">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SlidingTabs id="preview" tabs={TABS} value={tab} onChange={setTab} />
            <div className="flex flex-wrap gap-2">
              <MotionButton
                variant="unstyled"
                size="unstyled"
                {...press}
                onClick={downloadQuotationPdf}
                className="shimmer flex items-center gap-2 rounded-lg bg-gradient-brand px-4 py-2 text-sm font-semibold text-brand-foreground shadow-brand"
              >
                <Download className="h-4 w-4" />
                Download PDF
              </MotionButton>
              <button
                type="button"
                onClick={() => void downloadQuotationWord()}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-semibold"
              >
                <FileText className="h-4 w-4 text-brand" />
                Download Word (.docx)
              </button>
            </div>
          </div>
          <div className="mt-4 min-h-[510px] rounded-lg bg-surface px-3 py-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={tab + (status === "done" ? "d" : "")}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.12 }}
              >
                {tab === "Preview" && (isPdfQuotationTpl && mergedQuotationPdf ? <iframe src={mergedQuotationPdf.url} title={quotationTemplate?.fileName ?? "Quotation PDF"} className="h-[680px] w-full rounded-lg border border-border bg-white shadow-card" /> : <QuotationSheet items={items} quotation={quotation} customTemplate={quotationTemplate} />)}
                {tab === "Data Preview" && (
                  <div className="overflow-x-auto rounded-lg border border-border bg-card">
                    <table className="w-full text-sm">
                      <thead className="bg-muted text-left">
                        <tr>
                          <th className="p-2">#</th>
                          <th className="p-2">Product</th>
                          <th className="p-2">Qty</th>
                          <th className="p-2">Unit Price (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((it, idx) => (
                          <tr key={it.id} className="border-t border-border">
                            <td className="p-2">{idx + 1}</td>
                            <td className="p-1">
                              <input
                                value={it.description}
                                onChange={(e) =>
                                  setItems((a) => a.map((x) => (x.id === it.id ? { ...x, description: e.target.value } : x)))
                                }
                                className="w-full rounded-md bg-transparent px-2 py-1 focus:bg-surface focus:outline-hidden focus:ring-2 focus:ring-brand/30"
                              />
                            </td>
                            <td className="p-1">
                              <input
                                type="number"
                                min={0}
                                value={it.qty}
                                onChange={(e) =>
                                  setItems((a) => a.map((x) => (x.id === it.id ? { ...x, qty: Number(e.target.value) || 0 } : x)))
                                }
                                className="w-16 rounded-md bg-transparent px-2 py-1 focus:bg-surface focus:outline-hidden focus:ring-2 focus:ring-brand/30"
                              />
                            </td>
                            <td className="p-1">
                              <input
                                type="number"
                                min={0}
                                value={it.unitPrice}
                                onChange={(e) =>
                                  setItems((a) => a.map((x) => (x.id === it.id ? { ...x, unitPrice: Number(e.target.value) || 0 } : x)))
                                }
                                className="w-28 rounded-md bg-transparent px-2 py-1 focus:bg-surface focus:outline-hidden focus:ring-2 focus:ring-brand/30"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <button
                      type="button"
                      onClick={() => setItems((a) => [...a, { id: Date.now(), description: "New item", qty: 1, unitPrice: 0 }])}
                      className="w-full cursor-pointer border-t border-border p-2 text-sm font-semibold text-brand hover:bg-muted"
                    >
                      + Add row
                    </button>
                  </div>
                )}
                {tab === "Activity Log" && (
                  <ul className="space-y-2">
                    {log.map((l, i) => (
                      <li key={l + i} className="flex items-center gap-3 rounded-lg bg-card p-3 text-sm shadow-card">
                        <span className="h-2 w-2 rounded-full bg-brand" />
                        {l}
                      </li>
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



