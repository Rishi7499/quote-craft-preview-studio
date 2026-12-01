export type LineItem = { id: number; description: string; qty: number; unitPrice: number };

export const GST_RATE = 0.18;

export const sampleItems: LineItem[] = [
  { id: 1, description: "MacBook Air M2", qty: 1, unitPrice: 89900 },
  { id: 2, description: "Dell Inspiron 16", qty: 1, unitPrice: 58990 },
  { id: 3, description: "Fortinet Firewall", qty: 1, unitPrice: 125000 },
];

export function computeTotals(items: LineItem[]) {
  const subtotal = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
  const gst = Math.round(subtotal * GST_RATE);
  return { subtotal, gst, grandTotal: subtotal + gst };
}

export const formatINR = (n: number) => "₹" + n.toLocaleString("en-IN");

export const historyRows = [
  { id: "QTN-2025-1024", date: "01 Dec 2025", file: "Client_List.xlsx" },
  { id: "QTN-2025-1023", date: "28 Nov 2025", file: "Leads.csv" },
  { id: "QTN-2025-1022", date: "23 Nov 2025", file: "Sales_Data.xlsx" },
  { id: "QTN-2025-1021", date: "18 Nov 2025", file: "Products.csv" },
  { id: "QTN-2025-1020", date: "12 Nov 2025", file: "Inventory.xlsx" },
];
