import { commercialTerms, defaultProposalMeta, slaRows } from "./proposal-boilerplate";
import { readBlobText } from "./file-bytes";
import { readZipText } from "./zip-text";

export type EnterpriseTemplate = {
  id: string;
  name: string;
  sourceFile?: string;
  companyOverview: string;
  sla: string;
  terms: string;
  createdAt: string;
};

export const ENTERPRISE_TEMPLATE_STORAGE_KEY = "quoteai-enterprise-templates";
const STORAGE_KEY = ENTERPRISE_TEMPLATE_STORAGE_KEY;
const BRANDING_KEY = "quoteai-company-branding";

export function loadCompanyName() {
  if (typeof window === "undefined") return "KG Technosystems LLP";
  try { return window.localStorage.getItem(BRANDING_KEY) || "KG Technosystems LLP"; } catch { return "KG Technosystems LLP"; }
}

export function saveCompanyName(name: string) {
  if (typeof window !== "undefined" && name.trim()) window.localStorage.setItem(BRANDING_KEY, name.trim());
}

export const defaultEnterpriseTemplates: EnterpriseTemplate[] = [
  {
    id: "modern-blue",
    name: "Modern Blue",
    companyOverview: "KG Technosystems LLP designs, supplies and supports enterprise technology for organisations that need infrastructure they can run, not a stack they have to guess at.",
    sla: "Response and resolution clocks start when a ticket is logged with a reproducible description. Business hours are 09:30–18:30 IST, Monday to Friday, excluding public holidays.",
    terms: commercialTerms.join("\n"),
    createdAt: "",
  },
  {
    id: "minimal-corporate",
    name: "Minimal Corporate",
    companyOverview: "We deliver secure, supportable infrastructure programmes through a single accountable implementation and service team.",
    sla: slaRows.map((row) => `${row.priority}: ${row.response} response; ${row.resolution} resolution; ${row.coverage} coverage.`).join("\n"),
    terms: commercialTerms.join("\n"),
    createdAt: "",
  },
  {
    id: "simple-business",
    name: "Simple Business",
    companyOverview: "A practical technology partner for reliable deployments, transparent commercials and responsive post-deployment support.",
    sla: "Standard support is provided during business hours, with critical incidents escalated to the on-call service owner.",
    terms: commercialTerms.join("\n"),
    createdAt: "",
  },
];

export function loadEnterpriseTemplates(): EnterpriseTemplate[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is EnterpriseTemplate => Boolean(item && typeof item === "object" && "id" in item && "name" in item)) : [];
  } catch {
    return [];
  }
}

export function saveEnterpriseTemplate(template: Omit<EnterpriseTemplate, "id" | "createdAt"> & Partial<Pick<EnterpriseTemplate, "id" | "createdAt">>) {
  const next: EnterpriseTemplate = {
    ...template,
    id: template.id ?? `custom-${Date.now()}`,
    createdAt: template.createdAt ?? new Date().toISOString(),
  };
  const custom = loadEnterpriseTemplates().filter((item) => item.id !== next.id);
  if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...custom, next]));
  return next;
}

function sectionFromText(text: string, keywords: RegExp, nextKeywords: RegExp) {
  const start = text.search(keywords);
  if (start === -1) return "";
  const remaining = text.slice(start + 1);
  const next = remaining.search(nextKeywords);
  return text.slice(start, next === -1 ? text.length : start + 1 + next).trim().slice(0, 1800);
}

function cleanExtractedText(text: string) {
  return text.replace(/\s+/g, " ").replace(/\u0000/g, " ").trim();
}

export async function extractTemplateSections(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  let text = "";
  if (extension === "docx") {
    const xml = await readZipText(file, "word/document.xml");
    text = xml ? cleanExtractedText(new DOMParser().parseFromString(xml, "application/xml").documentElement.textContent ?? "") : "";
  } else if (extension === "txt" || extension === "md") {
    text = cleanExtractedText(await readBlobText(file));
  } else if (extension === "pdf") {
    const raw = await readBlobText(file);
    const matches = [...raw.matchAll(/\(([^()]*)\)\s*Tj/g)].map((match) => match[1] ?? "");
    text = cleanExtractedText(matches.join(" "));
  }

  const overview = sectionFromText(text, /company\s*(overview|profile)|about\s*us|capabilities/i, /sla|service\s*level|terms|conditions/i) || text.slice(0, 900);
  const sla = sectionFromText(text, /sla|service\s*level|support\s*matrix|response\s*target/i, /terms|conditions|commercial/i);
  const terms = sectionFromText(text, /terms|conditions|commercial\s*terms|validity/i, /sign[- ]?off|acceptance|signature/i);

  return {
    name: file.name.replace(/\.[^.]+$/, "") || "Imported proposal template",
    sourceFile: file.name,
    companyOverview: overview || defaultEnterpriseTemplates[0]!.companyOverview,
    sla: sla || defaultEnterpriseTemplates[0]!.sla,
    terms: terms || defaultEnterpriseTemplates[0]!.terms,
  };
}

export const templateToMeta = (template: EnterpriseTemplate | undefined) => template ? template : defaultEnterpriseTemplates[0];

export const defaultTemplateMeta = defaultProposalMeta;
