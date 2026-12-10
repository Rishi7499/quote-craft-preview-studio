import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import type { ProposalDocument } from "./proposal-schema";

function asciiMoney(amount: number): string {
  return "INR " + Math.round(amount).toLocaleString("en-IN");
}

function safeAscii(text: string): string {
  return text.replace(/₹/g, "INR ").replace(/[^\x20-\x7E]/g, " ").replace(/\s+/g, " ").trim();
}

export async function mergeBoqIntoClientPdf(
  pdfFile: File,
  proposal: ProposalDocument
): Promise<{ blob: Blob; url: string }> {
  const bytes = await pdfFile.arrayBuffer();
  const pdfDoc = await PDFDocument.load(bytes);
  const pages = pdfDoc.getPages();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Target the page containing the commercial/menu schedule (Page 1 in 2-page catering proposal, or Page 2 in 3-page IT proposal)
  const targetIdx = pages.length >= 3 ? 1 : 0;
  const page = pages[targetIdx]!;
  const { width, height } = page.getSize();

  const marginX = 44;
  const tableWidth = width - marginX * 2;
  // Cover the existing commercial table region on that page while keeping top banner, Section A, and Page 2/3 intact
  const topY = pages.length >= 3 ? height - 70 : height * 0.56;
  const boxHeight = topY - 36;

  page.drawRectangle({
    x: marginX - 4,
    y: 34,
    width: tableWidth + 8,
    height: boxHeight,
    color: rgb(1, 1, 1),
  });

  let y = topY - 14;

  // Section heading matching client document style
  page.drawText(safeAscii("Updated Commercial Schedule & Bill of Materials (BOQ)"), {
    x: marginX,
    y,
    size: 11.5,
    font: fontBold,
    color: rgb(0.6, 0.2, 0.07),
  });
  y -= 14;

  const metaLine = safeAscii(
    `Ref: ${proposal.meta.proposalRef} | Date: ${proposal.meta.date} | Client: ${proposal.meta.clientName || "Valued Client"}`
  );
  page.drawText(metaLine, {
    x: marginX,
    y,
    size: 8.5,
    font: fontRegular,
    color: rgb(0.35, 0.33, 0.31),
  });
  y -= 16;

  // Table Header
  const headerH = 20;
  page.drawRectangle({
    x: marginX,
    y: y - headerH + 5,
    width: tableWidth,
    height: headerH,
    color: rgb(0.11, 0.1, 0.09),
  });

  const colX = {
    sr: marginX + 6,
    desc: marginX + 30,
    qty: marginX + tableWidth - 175,
    rate: marginX + tableWidth - 125,
    total: marginX + tableWidth - 62,
  };

  page.drawText("#", { x: colX.sr, y: y - 9, size: 8, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Item Description & Specification", { x: colX.desc, y: y - 9, size: 8, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Qty", { x: colX.qty, y: y - 9, size: 8, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Unit Rate", { x: colX.rate, y: y - 9, size: 8, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Total", { x: colX.total, y: y - 9, size: 8, font: fontBold, color: rgb(1, 1, 1) });
  y -= headerH + 2;

  const items = proposal.commercials.items;
  const rowH = items.length > 8 ? 18 : 21;

  items.forEach((item, idx) => {
    if (y < 95) return;
    if (idx % 2 === 1) {
      page.drawRectangle({
        x: marginX,
        y: y - rowH + 5,
        width: tableWidth,
        height: rowH,
        color: rgb(0.98, 0.97, 0.96),
      });
    }
    page.drawLine({
      start: { x: marginX, y: y - rowH + 5 },
      end: { x: marginX + tableWidth, y: y - rowH + 5 },
      thickness: 0.4,
      color: rgb(0.84, 0.83, 0.82),
    });

    const desc = safeAscii(item.description).slice(0, 52);
    page.drawText(String(idx + 1).padStart(2, "0"), { x: colX.sr, y: y - 8, size: 8, font: fontRegular, color: rgb(0.15, 0.15, 0.15) });
    page.drawText(desc, { x: colX.desc, y: y - 8, size: 8, font: fontBold, color: rgb(0.11, 0.1, 0.09) });
    page.drawText(String(item.quantity), { x: colX.qty, y: y - 8, size: 8, font: fontRegular, color: rgb(0.15, 0.15, 0.15) });
    page.drawText(Math.round(item.unitPrice).toLocaleString("en-IN"), { x: colX.rate, y: y - 8, size: 8, font: fontRegular, color: rgb(0.15, 0.15, 0.15) });
    page.drawText(Math.round(item.total).toLocaleString("en-IN"), { x: colX.total, y: y - 8, size: 8, font: fontBold, color: rgb(0.11, 0.1, 0.09) });
    y -= rowH;
  });

  // Totals Footer
  y -= 6;
  const totalsX = marginX + tableWidth - 190;
  page.drawText("Subtotal (Excl. Tax):", { x: totalsX, y, size: 8.5, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  page.drawText(asciiMoney(proposal.commercials.subtotal), { x: colX.total - 10, y, size: 8.5, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
  y -= 14;

  page.drawText(`Applicable ${proposal.commercials.taxMode} (${Math.round(proposal.commercials.taxRate * 100)}%):`, {
    x: totalsX,
    y,
    size: 8.5,
    font: fontRegular,
    color: rgb(0.25, 0.25, 0.25),
  });
  page.drawText(asciiMoney(proposal.commercials.taxAmount), { x: colX.total - 10, y, size: 8.5, font: fontRegular, color: rgb(0.15, 0.15, 0.15) });
  y -= 18;

  page.drawRectangle({
    x: totalsX - 6,
    y: y - 5,
    width: 196,
    height: 20,
    color: rgb(0.6, 0.2, 0.07),
  });
  page.drawText("Grand Total:", { x: totalsX, y: y + 1, size: 9, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText(asciiMoney(proposal.commercials.grandTotal), { x: colX.total - 12, y: y + 1, size: 9, font: fontBold, color: rgb(1, 1, 1) });

  const modifiedBytes = await pdfDoc.save();
  const blob = new Blob([new Uint8Array(modifiedBytes)], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  return { blob, url };
}
