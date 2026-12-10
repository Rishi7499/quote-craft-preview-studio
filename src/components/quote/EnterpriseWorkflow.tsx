import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "./AppShell";
import { EnterpriseTemplateEditor } from "./EnterpriseTemplateEditor";
import { EnterpriseFormPanel } from "./EnterpriseFormPanel";
import { EnterprisePreviewPanel } from "./EnterprisePreviewPanel";
import { ProcessingCard } from "./ProcessingCard";
import { generateEnterpriseProposal, inferProposalMeta, initialEnterpriseContent, type EnterpriseAiContent } from "@/lib/enterprise-ai";
import { defaultEnterpriseTemplates, loadCompanyName, loadEnterpriseTemplates, saveCompanyName, saveEnterpriseTemplate, type EnterpriseTemplate } from "@/lib/enterprise-template";
import { defaultProposalMeta, type ProposalMeta } from "@/lib/proposal-boilerplate";
import type { LineItem } from "@/lib/quote-data";
import { buildProposalDocument } from "@/lib/proposal-assemble";
import { createBrandedStarterDocx, downloadBlob, mergeTemplateName, renderEnterpriseDocx, type DocxTemplateInfo } from "@/lib/docx-template";
import type { TaxMode } from "@/lib/proposal-schema";
import { ENTERPRISE_TEMPLATE_KEY, fileToDataUrl, loadStoredTemplate, saveStoredTemplate, storedTemplateToFile } from "@/lib/template-storage";
import { DocumentModeToggle, type DocumentMode } from "./DocumentModeToggle";

type Tab = "Preview" | "Data Preview" | "Activity Log";

export function EnterpriseWorkflow({ mode, onModeChange }: { mode: DocumentMode; onModeChange: (mode: DocumentMode) => void }) {
  const [meta, setMeta] = useState<ProposalMeta>({ ...defaultProposalMeta, companyName: loadCompanyName(), date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) });
  const [scope, setScope] = useState("");
  const [items, setItems] = useState<LineItem[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [wordTemplate, setWordTemplate] = useState<DocxTemplateInfo | null>(null);
  const [templates, setTemplates] = useState<EnterpriseTemplate[]>(defaultEnterpriseTemplates);
  const [templateId, setTemplateId] = useState(defaultEnterpriseTemplates[0]?.id ?? "modern-blue");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editTemplate, setEditTemplate] = useState<EnterpriseTemplate | undefined>();
  const [tab, setTab] = useState<Tab>("Preview");
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [step, setStep] = useState(0);
  const [pct, setPct] = useState(0);
  const [log, setLog] = useState(["Enterprise workspace ready"]);
  const mounted = useRef(true);
  const [taxMode, setTaxMode] = useState<TaxMode>("IGST");
  const [taxRate, setTaxRate] = useState(0.18);
  const [inferredFields, setInferredFields] = useState({ clientInferred: false, titleInferred: false });
  const [content, setContent] = useState<EnterpriseAiContent>(() => initialEnterpriseContent(meta, "", []));
  const allTemplates = [...defaultEnterpriseTemplates, ...templates.filter((item) => !defaultEnterpriseTemplates.some((base) => base.id === item.id))];
  const baseTemplate = allTemplates.find((item) => item.id === templateId) ?? allTemplates[0]!;
  const template: EnterpriseTemplate = useMemo(() => {
    if (!wordTemplate?.extracted) return baseTemplate;
    return {
      ...baseTemplate,
      name: wordTemplate.fileName.replace(/\.[^.]+$/, ""),
      companyOverview: wordTemplate.extracted.sections[0]?.paragraphs.join(" ") || baseTemplate.companyOverview,
      terms: wordTemplate.extracted.sections[wordTemplate.extracted.sections.length - 1]?.paragraphs.join("\n") || baseTemplate.terms,
    };
  }, [baseTemplate, wordTemplate]);
  const document = useMemo(() => buildProposalDocument({ meta, items, narrative: content, tax: { taxMode, taxRate } }), [meta, items, content, taxMode, taxRate]);

  useEffect(() => { mounted.current = true; const saved = loadEnterpriseTemplates(); setTemplates(saved); if (saved[0]) setTemplateId(saved[0].id); return () => { mounted.current = false; }; }, []);
  useEffect(() => { const stored = loadStoredTemplate(ENTERPRISE_TEMPLATE_KEY); const file = stored ? storedTemplateToFile(stored) : null; if (!file) return; void import("@/lib/docx-template").then(({ inspectDocxTemplate }) => inspectDocxTemplate(file)).then(setWordTemplate).catch(() => undefined); }, []);
  useEffect(() => { const info = wordTemplate; if (!info) return; void fileToDataUrl(info.file).then((dataUrl) => saveStoredTemplate(ENTERPRISE_TEMPLATE_KEY, { fileName: info.fileName, uploadedAt: new Date().toISOString(), valid: true, placeholders: info.placeholders, dataUrl, mimeType: info.file.type })); }, [wordTemplate]);
  useEffect(() => { if (!running && !done) setContent(initialEnterpriseContent(meta, scope, items, template)); }, [meta, scope, items, running, done, template]);
  const updateMeta = (key: keyof ProposalMeta, value: string) => { if (key === "companyName") saveCompanyName(value); if (key === "clientName") setInferredFields((current) => ({ ...current, clientInferred: false })); if (key === "projectTitle") setInferredFields((current) => ({ ...current, titleInferred: false })); setMeta((current) => ({ ...current, [key]: value })); };
  const saveTemplate = (next: EnterpriseTemplate) => { const saved = saveEnterpriseTemplate(next); setTemplates(loadEnterpriseTemplates()); setTemplateId(saved.id); setEditorOpen(false); };
  const openEditor = () => { setEditTemplate(template); setEditorOpen(true); };
  const downloadStarter = async () => { downloadBlob(await createBrandedStarterDocx(), "QuoteAI-Enterprise-Branded-Starter.docx"); toast.success("Branded Word starter downloaded"); };
  const downloadWord = async () => { try { const blob = await renderEnterpriseDocx(wordTemplate?.file ?? null, document); downloadBlob(blob, mergeTemplateName(wordTemplate, meta)); toast.success("Word proposal downloaded"); } catch (error) { toast.error(error instanceof Error ? error.message : "The Word proposal could not be generated"); } };
  const generate = async () => {
    if (running) return;
    const inferred = inferProposalMeta(meta, scope, items);
    saveCompanyName(inferred.meta.companyName);
    setMeta(inferred.meta);
    setInferredFields(inferred.inference);
    setRunning(true); setDone(false); setStep(0); setPct(10); setTab("Preview");
    try {
      setPct(25);
      const result = await generateEnterpriseProposal({ meta: inferred.meta, scope, items, template, onStep: () => { setStep(1); setPct(45); } });
      if (!mounted.current) return;
      setPct(70); setContent(result); setPct(85);
      setLog((current) => [`${inferred.meta.proposalRef} generated${result.usedFallback ? " with offline fallback content" : " with AI content"}`, ...current]);
      setPct(100); setStep(1); setDone(true); toast.success(result.usedFallback ? "Proposal generated with offline fallback" : "Enterprise proposal generated");
    } catch (error) {
      setDone(false); setPct(0); setStep(0); toast.error(error instanceof Error ? error.message : "Enterprise proposal generation failed.");
    } finally { if (mounted.current) setRunning(false); }
  };
  return <><PageHeader title="Enterprise Proposal Studio" subtitle="Build a complete, client-ready multi-page proposal from your project brief and BOQ" /><DocumentModeToggle value={mode} onChange={onModeChange} /><div className="grid items-start gap-5 md:grid-cols-[minmax(300px,4fr)_minmax(0,6fr)] xl:grid-cols-[minmax(300px,4fr)_minmax(0,6fr)]"><div className="space-y-4"><EnterpriseFormPanel inferredFields={inferredFields} meta={meta} scope={scope} file={file} wordTemplate={wordTemplate} templates={allTemplates} templateId={templateId} running={running} onMetaChange={updateMeta} onScopeChange={setScope} onItemsChange={setItems} onFileChange={setFile} onWordTemplateChange={setWordTemplate} onTemplateChange={setTemplateId} onGenerate={() => void generate()} onEditTemplate={openEditor} onDownloadStarter={() => void downloadStarter()} /><ProcessingCard pct={pct} status={running ? "running" : done ? "done" : "idle"} steps={["1/1 Structured Proposal Document"]} /></div><EnterprisePreviewPanel document={document} items={items} template={template} customTemplate={wordTemplate} tab={tab} log={log} done={done} onTabChange={setTab} onItemsChange={setItems} onTaxModeChange={setTaxMode} onTaxRateChange={setTaxRate} onDownloadWord={() => void downloadWord()} /></div><EnterpriseTemplateEditor open={editorOpen} template={editTemplate} onClose={() => { setEditorOpen(false); setEditTemplate(undefined); }} onSave={saveTemplate} /></>;
}



