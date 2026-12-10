import * as XLSX from "xlsx";
import type { LineItem } from "./quote-data";
import { readBlobArrayBuffer, readBlobText } from "./file-bytes";

export const INVALID_BOQ_FORMAT_ERROR =
  "Is file mein valid items ya prices nahi mile. Kripya aisi Excel/CSV file upload karein jisme kam se kam Item/Product ka naam aur Rate/Price likha ho.";

export type ParsedBoq = {
  items: LineItem[];
  source: "csv" | "xlsx" | "xls";
  acceptedRows: number;
  rejectedRows: number;
  warning?: string;
};

function parseNumber(value: string | number | undefined) {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (value === undefined || value === null) return 0;
  const normalized = String(value)
    .replace(/^\uFEFF/, "")
    .replace(/\b(?:INR|Rs\.?|₹|\$|USD|EUR)\s*/gi, "")
    .trim();
  if (!normalized) return 0;
  const negative = /^\(.*\)$/.test(normalized);
  const cleaned = normalized.replace(/[(),%\s]/g, "").replace(/,/g, "");
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return 0;
  return negative ? -parsed : parsed;
}

export function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  text = text.replace(/^\uFEFF/, "");
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const next = text[index + 1];
    if (character === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === "," && !quoted) {
      row.push(cell.trim());
      cell = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && next === "\n") index += 1;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }

  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

function normalizeHeader(value: string): string {
  return String(value ?? "")
    .replace(/^\uFEFF/, "")
    .toLowerCase()
    .replace(/\b(inr|rs|usd)\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function findColumn(headers: string[], patterns: RegExp[]): number {
  return headers.findIndex((header) => patterns.some((rx) => rx.test(header)));
}

export function repairUnquotedRow(row: string[], expectedColumns: number): string[] {
  if (expectedColumns < 3 || row.length <= expectedColumns) return row;
  const trailing = expectedColumns - 1;
  const description = row.slice(0, row.length - trailing).join(", ").replace(/\s+,/g, ",").replace(/,\s+/g, ", ").trim();
  return [description, ...row.slice(row.length - trailing)];
}

function rowsToItems(rows: string[][]): LineItem[] {
  if (!rows.length) return [];

  const descPatterns = [/desc/, /product/, /item/, /particular/, /material/, /scope/, /service/, /name/, /detail/, /work/, /goods/];
  const qtyPatterns = [/qty/, /quant/, /nos/, /unit[s]?$/, /count/, /pcs/, /pieces/];
  const ratePatterns = [/unit rate/, /unit price/, /rate/, /price/, /cost/, /mrp/, /fee/, /charge/, /amount/, /total/, /value/];

  let headerRowIndex = -1;
  let descriptionColumn = -1;
  let quantityColumn = -1;
  let rateColumn = -1;
  let normalizedHeaders: string[] = [];

  for (let r = 0; r < Math.min(rows.length, 12); r += 1) {
    const candidate = (rows[r] ?? []).map(normalizeHeader);
    const dCol = findColumn(candidate, descPatterns);
    const rCol = findColumn(candidate, ratePatterns);
    const qCol = findColumn(candidate, qtyPatterns);
    if (dCol >= 0 && rCol >= 0) {
      headerRowIndex = r;
      descriptionColumn = dCol;
      rateColumn = rCol;
      quantityColumn = qCol;
      normalizedHeaders = candidate;
      break;
    }
  }

  // Smart fallback: even if there is NO standard header row, detect first text column + first numeric price column automatically!
  if (headerRowIndex < 0) {
    const sampleRow = rows.find((r) => r.filter(Boolean).length >= 2);
    if (!sampleRow) throw new Error(INVALID_BOQ_FORMAT_ERROR);

    const hasHeaderWords = sampleRow.some((cell) => /[a-zA-Z]{3,}/.test(cell) && parseNumber(cell) === 0);
    const startIdx = hasHeaderWords && rows.length > 1 ? 1 : 0;
    const probe = rows[startIdx] ?? sampleRow;

    descriptionColumn = probe.findIndex((cell) => /[a-zA-Z]{2,}/.test(String(cell ?? "")));
    const numericCols = probe
      .map((cell, idx) => ({ idx, val: parseNumber(cell), raw: String(cell ?? "").trim() }))
      .filter((c) => c.idx !== descriptionColumn && c.raw.length > 0 && c.val > 0);

    if (descriptionColumn < 0 || !numericCols.length) {
      throw new Error(INVALID_BOQ_FORMAT_ERROR);
    }

    if (numericCols.length >= 2) {
      quantityColumn = numericCols[0]!.idx;
      rateColumn = numericCols[1]!.idx;
    } else {
      quantityColumn = -1;
      rateColumn = numericCols[0]!.idx;
    }
    headerRowIndex = startIdx - 1;
    normalizedHeaders = probe.map((_, i) => `col_${i}`);
  }

  const dataRows = rows.slice(headerRowIndex + 1);
  const modelColumn = normalizedHeaders.findIndex((header) => /model|sku|part|code|hsn/.test(header));

  const parsedRows = dataRows
    .map((row) => repairUnquotedRow(row, Math.max(normalizedHeaders.length, 2)))
    .map((row, index) => {
      const model = modelColumn >= 0 ? String(row[modelColumn] ?? "").trim() : "";
      const description = String(row[descriptionColumn] ?? "").trim();
      const rawQty = quantityColumn >= 0 ? parseNumber(row[quantityColumn]) : 1;
      const qty = rawQty > 0 ? rawQty : 1;
      const unitPrice = parseNumber(row[rateColumn]);
      return {
        id: index + 1,
        description: model && !description.includes(model) ? `${description} (${model})` : description,
        qty,
        unitPrice,
      };
    });

  return parsedRows.filter(
    (item) =>
      item.description.trim().length > 0 &&
      !/^(sr\.?\s*no|s\.?\s*no|sub\s*total|total|grand\s*total|gst|cgst|sgst|igst|tax|discount|round\s*off)$/i.test(item.description.trim()) &&
      item.unitPrice >= 0 &&
      Number.isFinite(item.qty) &&
      Number.isFinite(item.unitPrice),
  );
}

async function parseSpreadsheet(file: File): Promise<string[][]> {
  const workbook = XLSX.read(await readBlobArrayBuffer(file), { type: "array", cellDates: false });
  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;
    const rows = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1, raw: false, defval: "" });
    if (rows.some((r) => r.filter(Boolean).length >= 2)) return rows;
  }
  return [];
}

export async function parseBoqFile(file: File): Promise<ParsedBoq> {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension === "csv") {
    const rows = parseCsvRows(await readBlobText(file));
    const items = rowsToItems(rows);
    if (!items.length) throw new Error(INVALID_BOQ_FORMAT_ERROR);
    return { items, source: "csv", acceptedRows: items.length, rejectedRows: 0 };
  }
  if (extension === "xlsx" || extension === "xls") {
    try {
      const rows = await parseSpreadsheet(file);
      const items = rowsToItems(rows);
      if (!items.length) throw new Error(INVALID_BOQ_FORMAT_ERROR);
      return { items, source: extension, acceptedRows: items.length, rejectedRows: 0 };
    } catch (error) {
      if (error instanceof Error && error.message === INVALID_BOQ_FORMAT_ERROR) throw error;
      throw new Error("Yeh Excel file padhi nahi ja saki. Kripya check karein ki file password-protected ya corrupt toh nahi hai.");
    }
  }
  throw new Error("Sirf .xlsx, .xls, ya .csv files hi upload kar sakte hain.");
}
