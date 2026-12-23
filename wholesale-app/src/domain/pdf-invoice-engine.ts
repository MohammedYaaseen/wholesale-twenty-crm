import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

import {
  amountToIndianWords,
  type GstInvoiceTotals,
} from 'src/domain/gst-engine';
import { getStateNameFromCode } from 'src/domain/gst-states';
import {
  type AgingBuckets,
  type LedgerEntryWithBalance,
} from 'src/domain/ledger-engine';

export type PdfShopInfo = {
  legalName: string;
  tradeName?: string;
  gstin: string;
  stateCode: string;
  address: string;
  phone: string;
  bankDetails?: string;
  upiVpa?: string;
};

export type PdfPartyInfo = {
  name: string;
  gstin?: string;
  stateCode: string;
  address?: string;
  phone?: string;
};

export type PdfInvoiceLine = {
  name: string;
  batchNumber?: string;
  hsnCode: string;
  qty: number;
  unitCode: string;
  unitRate: number;
  discountAmount: number;
  taxableValue: number;
  gstRatePercent: number;
  lineTotal: number;
};

export type GstInvoicePdfInput = {
  shop: PdfShopInfo;
  buyer: PdfPartyInfo;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate?: string;
  counterId?: string;
  placeOfSupplyStateCode: string;
  lines: PdfInvoiceLine[];
  totals: GstInvoiceTotals;
  paidAmount: number;
  balanceDue: number;
  terms?: string;
};

export type LedgerStatementPdfInput = {
  shop: PdfShopInfo;
  party: PdfPartyInfo;
  periodLabel: string;
  openingBalance: number;
  entries: Array<LedgerEntryWithBalance & { particulars: string; refNo?: string }>;
  closingBalance: number;
  aging: AgingBuckets;
};

export type PurchaseOrderPdfInput = {
  shop: PdfShopInfo;
  supplier: PdfPartyInfo;
  poNumber: string;
  orderDate: string;
  expectedDate?: string;
  lines: Array<{
    name: string;
    hsnCode: string;
    orderedQty: number;
    unitCode: string;
    unitRate: number;
    gstRatePercent: number;
    lineTotal: number;
  }>;
  taxableTotal: number;
  taxTotal: number;
  grandTotal: number;
  notes?: string;
};

// Standard Helvetica (WinAnsi) lacks the INR glyph, so format with "Rs." to stay offline-safe.
const fmt = (value: number): string => value.toFixed(2);
const safe = (value: string): string =>
  value.replace(/₹/g, 'Rs.').replace(/[^\x20-\x7E]/g, ' ').trim();

export const buildUpiPaymentUri = (params: {
  upiVpa: string;
  payeeName: string;
  amount: number;
  invoiceNumber: string;
}): string => {
  const query = new URLSearchParams({
    pa: params.upiVpa,
    pn: params.payeeName,
    am: params.amount.toFixed(2),
    cu: 'INR',
    tn: `Invoice ${params.invoiceNumber}`,
  });
  return `upi://pay?${query.toString()}`;
};

export const generateGstInvoiceA4Pdf = async (
  input: GstInvoicePdfInput,
): Promise<Uint8Array> => {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 32;
  const contentWidth = pageWidth - margin * 2;
  const page = pdfDoc.addPage([pageWidth, pageHeight]);

  const drawText = (
    text: string,
    x: number,
    y: number,
    size = 8.5,
    isBold = false,
    color = rgb(0.1, 0.12, 0.15),
  ) => {
    page.drawText(safe(text), { x, y, size, font: isBold ? bold : font, color });
  };

  let y = pageHeight - margin;

  // Header
  drawText('TAX INVOICE', margin + contentWidth / 2 - 42, y, 13, true);
  y -= 18;
  page.drawRectangle({
    x: margin,
    y: y - 72,
    width: contentWidth,
    height: 76,
    borderColor: rgb(0.75, 0.78, 0.82),
    borderWidth: 0.75,
  });

  drawText(input.shop.tradeName || input.shop.legalName, margin + 8, y - 10, 11, true);
  drawText(input.shop.address, margin + 8, y - 24, 8);
  drawText(
    `GSTIN: ${input.shop.gstin} | State: ${input.shop.stateCode} (${getStateNameFromCode(input.shop.stateCode) ?? ''})`,
    margin + 8,
    y - 36,
    8,
  );
  drawText(`Phone: ${input.shop.phone}`, margin + 8, y - 48, 8);
  if (input.shop.upiVpa) {
    drawText(`UPI ID: ${input.shop.upiVpa}`, margin + 8, y - 60, 8, true);
  }

  const metaX = margin + contentWidth - 195;
  drawText(`Invoice No: ${input.invoiceNumber}`, metaX, y - 12, 8.5, true);
  drawText(`Date: ${input.invoiceDate}`, metaX, y - 25, 8);
  if (input.dueDate) {
    drawText(`Due Date: ${input.dueDate}`, metaX, y - 37, 8);
  }
  drawText(
    `POS: ${input.placeOfSupplyStateCode} (${getStateNameFromCode(input.placeOfSupplyStateCode) ?? ''})`,
    metaX,
    y - 49,
    8,
  );
  if (input.counterId) {
    drawText(`Counter: ${input.counterId}`, metaX, y - 61, 8);
  }

  y -= 86;

  // Buyer Box
  drawText('Bill To:', margin + 4, y, 8.5, true);
  drawText(input.buyer.name, margin + 44, y, 9, true);
  y -= 12;
  drawText(
    `GSTIN: ${input.buyer.gstin || 'Unregistered (B2C)'} | State: ${input.buyer.stateCode} | Phone: ${input.buyer.phone || '-'}`,
    margin + 4,
    y,
    8,
  );
  if (input.buyer.address) {
    y -= 11;
    drawText(input.buyer.address, margin + 4, y, 8);
  }

  y -= 18;

  // Line items table header
  page.drawRectangle({
    x: margin,
    y: y - 14,
    width: contentWidth,
    height: 18,
    color: rgb(0.93, 0.95, 0.97),
    borderColor: rgb(0.75, 0.78, 0.82),
    borderWidth: 0.5,
  });

  const cols = [
    { label: '#', x: margin + 4 },
    { label: 'Item / Batch', x: margin + 22 },
    { label: 'HSN', x: margin + 190 },
    { label: 'Qty', x: margin + 240 },
    { label: 'Rate', x: margin + 288 },
    { label: 'Disc', x: margin + 336 },
    { label: 'Taxable', x: margin + 378 },
    { label: 'GST%', x: margin + 432 },
    { label: 'Total', x: margin + 472 },
  ];
  for (const col of cols) {
    drawText(col.label, col.x, y - 9, 7.5, true);
  }
  y -= 24;

  const maxRowsOnPage = Math.min(input.lines.length, 22);
  for (let idx = 0; idx < maxRowsOnPage; idx += 1) {
    const line = input.lines[idx];
    const itemLabel = line.batchNumber ? `${line.name} [${line.batchNumber}]` : line.name;
    drawText(String(idx + 1), cols[0].x, y, 7.5);
    drawText(itemLabel.slice(0, 32), cols[1].x, y, 7.5);
    drawText(line.hsnCode, cols[2].x, y, 7.5);
    drawText(`${line.qty} ${line.unitCode}`, cols[3].x, y, 7.5);
    drawText(fmt(line.unitRate), cols[4].x, y, 7.5);
    drawText(fmt(line.discountAmount), cols[5].x, y, 7.5);
    drawText(fmt(line.taxableValue), cols[6].x, y, 7.5);
    drawText(`${line.gstRatePercent}%`, cols[7].x, y, 7.5);
    drawText(fmt(line.lineTotal), cols[8].x, y, 7.5, true);
    y -= 14;
  }

  y -= 8;
  page.drawLine({
    start: { x: margin, y },
    end: { x: margin + contentWidth, y },
    thickness: 0.75,
    color: rgb(0.75, 0.78, 0.82),
  });
  y -= 16;

  // Tax Totals (right column) + Amount in words (left column)
  const rightX = margin + contentWidth - 180;
  drawText(`Taxable Total:`, rightX, y, 8);
  drawText(`Rs. ${fmt(input.totals.taxableTotal)}`, rightX + 95, y, 8);
  y -= 12;

  if (input.totals.isInterState) {
    drawText('IGST Total:', rightX, y, 8);
    drawText(`Rs. ${fmt(input.totals.igstTotal)}`, rightX + 95, y, 8);
    y -= 12;
  } else {
    drawText('CGST Total:', rightX, y, 8);
    drawText(`Rs. ${fmt(input.totals.cgstTotal)}`, rightX + 95, y, 8);
    y -= 12;
    drawText('SGST Total:', rightX, y, 8);
    drawText(`Rs. ${fmt(input.totals.sgstTotal)}`, rightX + 95, y, 8);
    y -= 12;
  }

  if (input.totals.cessTotal > 0) {
    drawText('Cess Total:', rightX, y, 8);
    drawText(`Rs. ${fmt(input.totals.cessTotal)}`, rightX + 95, y, 8);
    y -= 12;
  }

  drawText('Round Off:', rightX, y, 8);
  drawText(`Rs. ${fmt(input.totals.roundOff)}`, rightX + 95, y, 8);
  y -= 14;
  drawText('GRAND TOTAL:', rightX, y, 10, true);
  drawText(`Rs. ${fmt(input.totals.grandTotal)}`, rightX + 95, y, 10, true);

  drawText('Amount in words:', margin + 4, y + 36, 7.5, true);
  drawText(amountToIndianWords(input.totals.grandTotal).slice(0, 68), margin + 4, y + 24, 8);
  drawText(
    `Paid: Rs. ${fmt(input.paidAmount)} | Balance Due: Rs. ${fmt(input.balanceDue)}`,
    margin + 4,
    y + 8,
    8.5,
    true,
  );

  y -= 26;

  // HSN Summary Table
  drawText('HSN / Tax Summary', margin + 4, y, 8.5, true);
  y -= 12;
  drawText('HSN | Rate | Qty | Taxable | CGST | SGST | IGST | Cess | Total Tax', margin + 4, y, 7, true);
  y -= 11;
  for (const row of input.totals.hsnSummary.slice(0, 8)) {
    drawText(
      `${row.hsnCode} | ${row.gstRatePercent}% | ${row.totalQty} | ${fmt(row.taxableValue)} | ${fmt(row.cgstAmount)} | ${fmt(row.sgstAmount)} | ${fmt(row.igstAmount)} | ${fmt(row.cessAmount)} | ${fmt(row.totalTax)}`,
      margin + 4,
      y,
      7,
    );
    y -= 10;
  }

  // Footer
  const footerY = margin + 42;
  if (input.shop.bankDetails) {
    drawText(`Bank: ${input.shop.bankDetails}`, margin + 4, footerY + 12, 7.5);
  }
  drawText(
    input.terms || 'Terms: Goods once sold will be taken back only with valid credit note.',
    margin + 4,
    footerY,
    7,
  );
  drawText(`For ${input.shop.tradeName || input.shop.legalName}`, rightX, footerY + 12, 8, true);
  drawText('Authorized Signatory', rightX, footerY - 12, 7.5);

  return pdfDoc.save();
};

export const generateThermal80mmPdf = async (
  input: GstInvoicePdfInput,
): Promise<Uint8Array> => {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Courier);
  const bold = await pdfDoc.embedFont(StandardFonts.CourierBold);

  const width = 226.77; // 80mm in points
  const height = Math.max(300, 210 + input.lines.length * 22);
  const page = pdfDoc.addPage([width, height]);
  const margin = 10;
  let y = height - 18;

  const line = (text: string, size = 7.5, isBold = false) => {
    page.drawText(safe(text), {
      x: margin,
      y,
      size,
      font: isBold ? bold : font,
      color: rgb(0, 0, 0),
    });
    y -= size + 3.5;
  };

  line(input.shop.tradeName || input.shop.legalName, 9.5, true);
  line(`GSTIN: ${input.shop.gstin}`, 7);
  line(`Ph: ${input.shop.phone}`, 7);
  line('--------------------------------');
  line(`INV: ${input.invoiceNumber}`, 7.5, true);
  line(`Date: ${input.invoiceDate}  ${input.counterId ?? ''}`, 7);
  line(`Buyer: ${input.buyer.name.slice(0, 24)}`, 7);
  line('--------------------------------');

  for (const item of input.lines) {
    line(item.name.slice(0, 28), 7, true);
    line(
      `${item.qty}${item.unitCode} x ${fmt(item.unitRate)} (${item.gstRatePercent}%) = ${fmt(item.lineTotal)}`,
      6.8,
    );
  }

  line('--------------------------------');
  line(`Taxable : Rs. ${fmt(input.totals.taxableTotal)}`, 7);
  if (input.totals.isInterState) {
    line(`IGST    : Rs. ${fmt(input.totals.igstTotal)}`, 7);
  } else {
    line(`CGST    : Rs. ${fmt(input.totals.cgstTotal)}`, 7);
    line(`SGST    : Rs. ${fmt(input.totals.sgstTotal)}`, 7);
  }
  line(`Round   : Rs. ${fmt(input.totals.roundOff)}`, 7);
  line(`TOTAL   : Rs. ${fmt(input.totals.grandTotal)}`, 9, true);
  line(`Paid: ${fmt(input.paidAmount)} | Due: ${fmt(input.balanceDue)}`, 7, true);
  if (input.shop.upiVpa) {
    line(`UPI: ${input.shop.upiVpa}`, 6.8);
  }
  line('Thank you for your business!', 7);

  return pdfDoc.save();
};

export const generateLedgerStatementPdf = async (
  input: LedgerStatementPdfInput,
): Promise<Uint8Array> => {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const page = pdfDoc.addPage([595.28, 841.89]);
  const margin = 32;
  let y = 805;

  const draw = (text: string, x: number, size = 8.5, isBold = false) => {
    page.drawText(safe(text), { x, y, size, font: isBold ? bold : font });
  };

  draw(`LEDGER STATEMENT - ${input.shop.tradeName || input.shop.legalName}`, margin, 12, true);
  y -= 16;
  draw(`Party: ${input.party.name} | GSTIN: ${input.party.gstin || 'Unregistered'} | Period: ${input.periodLabel}`, margin, 8.5);
  y -= 16;
  draw(`Opening Balance: Rs. ${fmt(input.openingBalance)}`, margin, 9, true);
  y -= 16;

  draw('Date', margin, 8, true);
  draw('Particulars', margin + 68, 8, true);
  draw('Ref', margin + 235, 8, true);
  draw('Debit', margin + 315, 8, true);
  draw('Credit', margin + 385, 8, true);
  draw('Balance', margin + 455, 8, true);
  y -= 14;

  for (const entry of input.entries.slice(0, 35)) {
    draw(entry.entryDateIso.slice(0, 10), margin, 7.5);
    draw(entry.particulars.slice(0, 30), margin + 68, 7.5);
    draw((entry.refNo ?? '').slice(0, 14), margin + 235, 7.5);
    draw(entry.debitAmount > 0 ? fmt(entry.debitAmount) : '-', margin + 315, 7.5);
    draw(entry.creditAmount > 0 ? fmt(entry.creditAmount) : '-', margin + 385, 7.5);
    draw(fmt(entry.runningBalance), margin + 455, 7.5, true);
    y -= 13;
  }

  y -= 12;
  draw(`Closing Balance: Rs. ${fmt(input.closingBalance)}`, margin, 10, true);
  y -= 18;
  draw(
    `Aging — Current: ${fmt(input.aging.current)} | 1-30d: ${fmt(input.aging.days1To30)} | 31-60d: ${fmt(input.aging.days31To60)} | 61-90d: ${fmt(input.aging.days61To90)} | 90+d: ${fmt(input.aging.days90Plus)}`,
    margin,
    8,
  );

  return pdfDoc.save();
};

export const generatePurchaseOrderPdf = async (
  input: PurchaseOrderPdfInput,
): Promise<Uint8Array> => {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const page = pdfDoc.addPage([595.28, 841.89]);
  const margin = 32;
  let y = 805;

  const draw = (text: string, x: number, size = 8.5, isBold = false) => {
    page.drawText(safe(text), { x, y, size, font: isBold ? bold : font });
  };

  draw(`PURCHASE ORDER - ${input.poNumber}`, margin, 13, true);
  y -= 18;
  draw(`From: ${input.shop.tradeName || input.shop.legalName} | GSTIN: ${input.shop.gstin}`, margin, 8.5, true);
  y -= 13;
  draw(`Supplier: ${input.supplier.name} | GSTIN: ${input.supplier.gstin || '-'} | Phone: ${input.supplier.phone || '-'}`, margin, 8.5);
  y -= 13;
  draw(`Order Date: ${input.orderDate}${input.expectedDate ? ` | Expected: ${input.expectedDate}` : ''}`, margin, 8.5);
  y -= 20;

  draw('Item', margin, 8, true);
  draw('HSN', margin + 210, 8, true);
  draw('Qty', margin + 265, 8, true);
  draw('Rate', margin + 325, 8, true);
  draw('GST%', margin + 390, 8, true);
  draw('Total', margin + 455, 8, true);
  y -= 14;

  for (const line of input.lines.slice(0, 30)) {
    draw(line.name.slice(0, 36), margin, 8);
    draw(line.hsnCode, margin + 210, 8);
    draw(`${line.orderedQty} ${line.unitCode}`, margin + 265, 8);
    draw(fmt(line.unitRate), margin + 325, 8);
    draw(`${line.gstRatePercent}%`, margin + 390, 8);
    draw(fmt(line.lineTotal), margin + 455, 8, true);
    y -= 14;
  }

  y -= 12;
  draw(`Taxable: Rs. ${fmt(input.taxableTotal)} | Tax: Rs. ${fmt(input.taxTotal)} | Grand Total: Rs. ${fmt(input.grandTotal)}`, margin, 10, true);
  y -= 14;
  draw(amountToIndianWords(input.grandTotal), margin, 8);
  if (input.notes) {
    y -= 18;
    draw(`Notes: ${input.notes}`, margin, 8);
  }

  return pdfDoc.save();
};
