import type { EnterpriseTemplate } from "./enterprise-template";
import { fallbackNarrative } from "./proposal-document";
import type { ProposalMeta } from "./proposal-boilerplate";
import type { AiNarrative } from "./proposal-schema";
import { aiNarrativeSchema } from "./proposal-schema";
import type { LineItem } from "./quote-data";

export type EnterpriseAiContent = AiNarrative & { usedFallback: boolean };
type AiStep = 1;

const ENDPOINT = "http://localhost:20128/v1/chat/completions";
const MODEL = "coding-pro";
const TIMEOUT_MS = 25_000;

function titleCase(value: string) {
  return value.replace(/\b\w/g, (letter) => letter.toUpperCase()).replace(/\s+/g, " ").trim();
}

export function inferClient(prompt: string): { value: string; inferred: boolean } {
  const match = prompt.match(/\bfor\s+([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*){0,4})/);
  const value = match?.[1]?.trim();
  if (!value || /^(the|a|an|our|this)$/i.test(value)) return { value: "", inferred: false };
  return { value: titleCase(value), inferred: true };
}

export function inferProject(prompt: string, items: LineItem[]): { value: string; inferred: boolean } {
  const text = `${prompt} ${items.map((item) => item.description).join(" ")}`.toLowerCase();
  if (/camera|cctv|nvr|surveillance/.test(text) && /switch|poe|firewall|fortigate/.test(text)) return { value: "Integrated CCTV, Network & Security Infrastructure Deployment", inferred: true };
  if (/camera|cctv|nvr|surveillance/.test(text)) return { value: "Enterprise CCTV & Video Surveillance Deployment", inferred: true };
  if (/firewall|fortigate|utm|sd-wan/.test(text)) return { value: "Secure Network & Firewall Modernisation Programme", inferred: true };
  if (/switch|router|wireless|network/.test(text)) return { value: "Enterprise Network Infrastructure Deployment", inferred: true };
  return { value: "", inferred: false };
}

export function inferProposalMeta(meta: ProposalMeta, prompt: string, items: LineItem[]) {
  const client = inferClient(prompt);
  const project = inferProject(prompt, items);
  return {
    meta: {
      ...meta,
      clientName: meta.clientName.trim() || client.value,
      projectTitle: meta.projectTitle.trim() || project.value,
      preparedBy: meta.preparedBy.trim() || meta.companyName || "KG Technosystems LLP",
      proposalRef: meta.proposalRef.trim() || `KGT-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
    },
    inference: { clientInferred: !meta.clientName.trim() && client.inferred, titleInferred: !meta.projectTitle.trim() && project.inferred },
  };
}

function boqLines(items: LineItem[]) {
  if (!items.length) return "No BOQ uploaded.";
  return items.map((item, index) => `${index + 1}. ${item.description} | Qty: ${item.qty}`).join("\n");
}

function promptFor(meta: ProposalMeta, scope: string, items: LineItem[], template: EnterpriseTemplate) {
  return [
    "You are an Enterprise Solutions Architect at KG Technosystems LLP writing a polished B2B technical proposal.",
    "Return ONLY a single valid JSON object (no markdown fences, no commentary).",
    "Rules:",
    "- Write confident, executive-grade engineering prose tailored to the supplied BOQ hardware and brief.",
    "- Explain topology, perimeter security, PoE distribution, and surveillance/wireless coverage based on the supplied items.",
    "- Do NOT invent unverified model numbers, camera MP resolutions, PoE wattage budgets, VLAN IDs, or throughput numbers; list any unconfirmed specs concisely in missingInfo and assumptions.",
    "- Do NOT calculate prices, GST, or totals.",
    'Required exact JSON shape: {"executiveSummary":{"projectOverview":"...","businessObjectives":["..."],"expectedOutcomes":["..."]},"technicalSolution":{"networkArchitecture":"...","hardwareDetails":[{"description":"...","modelNumber":null,"quantity":1,"role":"...","verifiedSpecifications":[]}],"securityDesign":"...","integrationPlan":"..."},"implementationRoadmap":[{"phase":"Phase 1: ...","duration":"...","activities":["..."],"deliverables":"..."}],"sla":{"supportHours":"...","responseTimes":[{"priority":"P1 - Critical","response":"30 minutes","resolution":"4 business hours"}],"escalationMatrix":[{"level":"L1","owner":"Service Desk","trigger":"Initial ticket triage"}],"serviceAvailability":"...","exclusions":["..."]},"assumptions":["..."],"exclusions":["..."],"risks":["..."],"missingInfo":["..."],"warnings":["..."]}',
    `Company: ${meta.companyName}`,
    `Client: ${meta.clientName || "Prospective Enterprise Client"}`,
    `Project: ${meta.projectTitle || "Enterprise IT Infrastructure Deployment"}`,
    `Brief: ${scope || "Turnkey supply, installation, integration, and commissioning of the supplied BOQ."}`,
    `Company Context: ${template.companyOverview}`,
    `BOQ Items:\n${boqLines(items)}`,
  ].join("\n");
}

export function stripJsonFence(value: string): string {
  const fenced = value.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const clean = (fenced?.[1] ?? value).trim();
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  return start >= 0 && end > start ? clean.slice(start, end + 1) : clean;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function cleanStrings(arr: unknown, fallback: string[]): string[] {
  if (!Array.isArray(arr)) return fallback;
  const list = arr.map((v) => String(v ?? "").trim()).filter(Boolean);
  return list.length ? list : fallback;
}

export function parseNarrative(raw: string): AiNarrative {
  const parsed: unknown = JSON.parse(stripJsonFence(raw));
  const root = asRecord(parsed);
  const src = (root && "narrative" in root ? asRecord(root["narrative"]) : root) ?? {};
  const exec = asRecord(src["executiveSummary"]) ?? {};
  const tech = asRecord(src["technicalSolution"]) ?? {};
  const sla = asRecord(src["sla"]) ?? {};

  const normalized = {
    executiveSummary: {
      projectOverview: String(exec["projectOverview"] ?? "").trim() || "Turnkey enterprise infrastructure deployment covering supply, installation, configuration, and commissioning.",
      businessObjectives: cleanStrings(exec["businessObjectives"], ["Deliver a secure, reliable, and scalable enterprise IT environment."]),
      expectedOutcomes: cleanStrings(exec["expectedOutcomes"], ["Fully commissioned infrastructure with documented handover."]),
    },
    technicalSolution: {
      networkArchitecture: String(tech["networkArchitecture"] ?? "").trim() || "Layered core-to-edge enterprise architecture designed around the supplied BOQ components.",
      hardwareDetails: Array.isArray(tech["hardwareDetails"])
        ? tech["hardwareDetails"]
            .map((entry) => asRecord(entry))
            .filter((entry): entry is Record<string, unknown> => Boolean(entry && String(entry["description"] ?? "").trim()))
            .map((entry) => ({
              description: String(entry["description"]).trim(),
              modelNumber: entry["modelNumber"] ? String(entry["modelNumber"]).trim() : null,
              quantity: Math.max(1, Math.round(Number(entry["quantity"]) || 1)),
              role: String(entry["role"] ?? "Core infrastructure component").trim() || "Core infrastructure component",
              verifiedSpecifications: Array.isArray(entry["verifiedSpecifications"])
                ? entry["verifiedSpecifications"].map((s) => String(s ?? "").trim()).filter(Boolean)
                : [],
            }))
        : [],
      securityDesign: String(tech["securityDesign"] ?? "").trim() || "Perimeter firewall enforcement, segmented access control, and hardened management interfaces.",
      integrationPlan: String(tech["integrationPlan"] ?? "").trim() || "Phased staging, rack mounting, structured cabling termination, and end-to-end validation.",
    },
    implementationRoadmap: Array.isArray(src["implementationRoadmap"]) && src["implementationRoadmap"].length
      ? src["implementationRoadmap"]
          .map((p) => asRecord(p))
          .filter((p): p is Record<string, unknown> => Boolean(p))
          .map((p, i) => ({
            phase: String(p["phase"] ?? `Phase ${i + 1}`).trim() || `Phase ${i + 1}`,
            duration: String(p["duration"] ?? "TBD").trim() || "TBD",
            activities: cleanStrings(p["activities"], ["Site readiness, deployment, and functional verification."]),
            deliverables: String(p["deliverables"] ?? "Signed commissioning checklist.").trim() || "Signed commissioning checklist.",
          }))
      : [
          {
            phase: "Phase 1: Site Survey & Staging",
            duration: "Week 1",
            activities: ["Verify site readiness, rack power, and network topology."],
            deliverables: "Approved implementation plan.",
          },
        ],
    sla: {
      supportHours: String(sla["supportHours"] ?? "09:30–18:30 IST, Monday to Friday").trim(),
      responseTimes: Array.isArray(sla["responseTimes"]) && sla["responseTimes"].length
        ? sla["responseTimes"]
            .map((r) => asRecord(r))
            .filter((r): r is Record<string, unknown> => Boolean(r))
            .map((r) => ({
              priority: String(r["priority"] ?? "P1 - Critical").trim(),
              response: String(r["response"] ?? "30 minutes").trim(),
              resolution: String(r["resolution"] ?? "4 business hours").trim(),
            }))
        : [{ priority: "P1 - Critical", response: "30 minutes", resolution: "4 business hours" }],
      escalationMatrix: Array.isArray(sla["escalationMatrix"]) && sla["escalationMatrix"].length
        ? sla["escalationMatrix"]
            .map((e) => asRecord(e))
            .filter((e): e is Record<string, unknown> => Boolean(e))
            .map((e) => ({
              level: String(e["level"] ?? "L1").trim(),
              owner: String(e["owner"] ?? "Service Desk").trim(),
              trigger: String(e["trigger"] ?? "Initial incident logging").trim(),
            }))
        : [{ level: "L1", owner: "Service Desk", trigger: "Initial incident logging" }],
      serviceAvailability: String(sla["serviceAvailability"] ?? "Subject to finalized AMC / SLA tier.").trim(),
      exclusions: Array.isArray(sla["exclusions"]) ? sla["exclusions"].map((x) => String(x ?? "").trim()).filter(Boolean) : [],
    },
    assumptions: Array.isArray(src["assumptions"]) ? src["assumptions"].map((x) => String(x ?? "").trim()).filter(Boolean) : [],
    exclusions: Array.isArray(src["exclusions"]) ? src["exclusions"].map((x) => String(x ?? "").trim()).filter(Boolean) : [],
    risks: Array.isArray(src["risks"]) ? src["risks"].map((x) => String(x ?? "").trim()).filter(Boolean) : [],
    missingInfo: Array.isArray(src["missingInfo"]) ? src["missingInfo"].map((x) => String(x ?? "").trim()).filter(Boolean) : [],
    warnings: Array.isArray(src["warnings"]) ? src["warnings"].map((x) => String(x ?? "").trim()).filter(Boolean) : [],
  };

  return aiNarrativeSchema.parse(normalized);
}

async function callModel(prompt: string, signal: AbortSignal): Promise<string> {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, temperature: 0.25, messages: [{ role: "user", content: prompt }] }),
    signal,
  });
  if (!response.ok) throw new Error(`OmniRoute returned HTTP ${response.status}`);
  const data: unknown = await response.json();
  const choices = asRecord(data)?.["choices"];
  const first = Array.isArray(choices) ? asRecord(choices[0]) : null;
  const message = first ? asRecord(first["message"]) : null;
  const text = message?.["content"];
  if (typeof text !== "string" || !text.trim()) throw new Error("OmniRoute returned empty content");
  return text.trim();
}

async function requestOnce(prompt: string): Promise<AiNarrative> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return parseNarrative(await callModel(prompt, controller.signal));
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateEnterpriseProposal(input: {
  meta: ProposalMeta;
  scope: string;
  items: LineItem[];
  template: EnterpriseTemplate;
  onStep?: (step: AiStep) => void;
}): Promise<EnterpriseAiContent> {
  const fallback = fallbackNarrative(input.meta, input.scope, input.items, input.template);
  input.onStep?.(1);
  const prompt = promptFor(input.meta, input.scope, input.items, input.template);
  try {
    return { ...(await requestOnce(prompt)), usedFallback: false };
  } catch (err) {
    const reason = err instanceof Error ? err.message : "OmniRoute unavailable";
    console.warn("[QuoteAI] Falling back to offline narrative:", reason);
    return {
      ...fallback,
      warnings: [`AI Gateway fallback used (${reason}). Verify OmniRoute is running on localhost:20128.`, ...fallback.warnings],
      usedFallback: true,
    };
  }
}

export function initialEnterpriseContent(meta: ProposalMeta, scope: string, items: LineItem[], template?: EnterpriseTemplate): EnterpriseAiContent {
  const boilerplate = template ?? { id: "offline", name: "Offline", companyOverview: "", sla: "", terms: "", createdAt: "" };
  return { ...fallbackNarrative(meta, scope, items, boilerplate), usedFallback: true };
}
