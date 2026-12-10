import { readBlobArrayBuffer } from "./file-bytes";

export type StoredTemplateRecord = {
  fileName: string;
  uploadedAt: string;
  valid: boolean;
  placeholders: string[];
  dataUrl?: string;
  mimeType?: string;
};

export const QUOTATION_TEMPLATE_KEY = "quoteai-quotation-template";
export const ENTERPRISE_TEMPLATE_KEY = "quoteai-enterprise-proposal-template";

function load(key: string): StoredTemplateRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
    return value && typeof value === "object" && "fileName" in value ? value as StoredTemplateRecord : null;
  } catch {
    return null;
  }
}

export function loadStoredTemplate(key: string): StoredTemplateRecord | null { return load(key); }
export function saveStoredTemplate(key: string, record: StoredTemplateRecord): void { if (typeof window !== "undefined") window.localStorage.setItem(key, JSON.stringify(record)); }
export function removeStoredTemplate(key: string): void { if (typeof window !== "undefined") window.localStorage.removeItem(key); }

export async function fileToDataUrl(file: File): Promise<string> {
  const bytes = new Uint8Array(await readBlobArrayBuffer(file));
  let binary = "";
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  return `data:${file.type || "application/octet-stream"};base64,${btoa(binary)}`;
}

export function storedTemplateToFile(record: StoredTemplateRecord): File | null {
  if (!record.dataUrl) return null;
  const comma = record.dataUrl.indexOf(",");
  if (comma < 0) return null;
  try {
    const binary = atob(record.dataUrl.slice(comma + 1));
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return new File([bytes], record.fileName, { type: record.mimeType || "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  } catch { return null; }
}
