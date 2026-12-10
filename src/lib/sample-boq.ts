export const SAMPLE_BOQ_ROWS = [
  ["FortiGate Firewall", "1", "125000"],
  ["24-Port Managed PoE Network Switch", "3", "38500"],
  ["Enterprise Wi-Fi Access Point", "6", "18500"],
  ["IP Security Camera", "28", "7200"],
  ["Network Rack Cabinet", "2", "24000"],
  ["Cat6 Network Cabling", "1200", "85"],
] as const;

export const SAMPLE_BOQ_FILENAME = "Sample_IT_BOQ.csv";

export function createSampleBoqCsv(): string {
  const escape = (value: string) => /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
  return ["Description,Quantity,Unit Rate", ...SAMPLE_BOQ_ROWS.map((row) => row.map(escape).join(","))].join("\n");
}

export function downloadSampleBoq(): void {
  const blob = new Blob([createSampleBoqCsv()], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = SAMPLE_BOQ_FILENAME;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
