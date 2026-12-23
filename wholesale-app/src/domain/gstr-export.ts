import { roundCurrency, type HsnSummaryRow } from 'src/domain/gst-engine';

export type GstrInvoiceRecord = {
  invoiceNumber: string;
  invoiceDate: string;
  buyerName: string;
  buyerGstin?: string;
  placeOfSupplyStateCode: string;
  isInterState: boolean;
  taxableTotal: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  cessTotal: number;
  grandTotal: number;
  hsnRows: HsnSummaryRow[];
};

export type GstrCreditNoteRecord = {
  creditNoteNumber: string;
  issuedDate: string;
  originalInvoiceNumber: string;
  buyerGstin?: string;
  placeOfSupplyStateCode: string;
  taxableTotal: number;
  gstRatePercent: number;
  grandTotal: number;
  reason: string;
};

export type DayEndPaymentRow = {
  counterId: string;
  mode: 'CASH' | 'UPI' | 'NEFT' | 'CHEQUE' | 'CARD';
  amount: number;
};

export type DayEndSummary = {
  invoiceCount: number;
  grossSales: number;
  totalCash: number;
  totalUpi: number;
  totalNeft: number;
  totalCheque: number;
  totalCard: number;
  totalCollected: number;
  totalCreditSales: number;
  byCounter: Record<string, number>;
};

const csvCell = (value: string | number | undefined): string => {
  const str = value === undefined ? '' : String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const toCsv = (headers: string[], rows: Array<Array<string | number | undefined>>): string =>
  [headers.map(csvCell).join(','), ...rows.map((row) => row.map(csvCell).join(','))].join('\n');

export const buildGstr1B2bCsv = (invoices: GstrInvoiceRecord[]): string => {
  const b2b = invoices.filter((inv) => Boolean(inv.buyerGstin?.trim()));
  return toCsv(
    [
      'GSTIN/UIN of Recipient',
      'Receiver Name',
      'Invoice Number',
      'Invoice Date',
      'Invoice Value',
      'Place Of Supply',
      'Taxable Value',
      'IGST',
      'CGST',
      'SGST',
      'Cess',
    ],
    b2b.map((inv) => [
      inv.buyerGstin,
      inv.buyerName,
      inv.invoiceNumber,
      inv.invoiceDate,
      inv.grandTotal.toFixed(2),
      inv.placeOfSupplyStateCode,
      inv.taxableTotal.toFixed(2),
      inv.igstTotal.toFixed(2),
      inv.cgstTotal.toFixed(2),
      inv.sgstTotal.toFixed(2),
      inv.cessTotal.toFixed(2),
    ]),
  );
};

export const buildGstr1B2csCsv = (invoices: GstrInvoiceRecord[]): string => {
  const b2c = invoices.filter((inv) => !inv.buyerGstin?.trim());
  const grouped = new Map<string, { state: string; isInter: boolean; rate: number; taxable: number; cess: number }>();

  for (const inv of b2c) {
    for (const hsn of inv.hsnRows) {
      const key = `${inv.placeOfSupplyStateCode}|${inv.isInterState ? 'INTER' : 'INTRA'}|${hsn.gstRatePercent}`;
      const row = grouped.get(key) ?? {
        state: inv.placeOfSupplyStateCode,
        isInter: inv.isInterState,
        rate: hsn.gstRatePercent,
        taxable: 0,
        cess: 0,
      };
      row.taxable = roundCurrency(row.taxable + hsn.taxableValue);
      row.cess = roundCurrency(row.cess + hsn.cessAmount);
      grouped.set(key, row);
    }
  }

  return toCsv(
    ['Type', 'Place Of Supply', 'Rate', 'Taxable Value', 'Cess Amount'],
    Array.from(grouped.values()).map((row) => [
      row.isInter ? 'OE-INTER' : 'OE-INTRA',
      row.state,
      row.rate,
      row.taxable.toFixed(2),
      row.cess.toFixed(2),
    ]),
  );
};

export const buildGstr1HsnCsv = (invoices: GstrInvoiceRecord[]): string => {
  const grouped = new Map<string, HsnSummaryRow>();
  for (const inv of invoices) {
    for (const row of inv.hsnRows) {
      const key = `${row.hsnCode}|${row.gstRatePercent}`;
      const acc = grouped.get(key) ?? {
        hsnCode: row.hsnCode,
        gstRatePercent: row.gstRatePercent,
        totalQty: 0,
        taxableValue: 0,
        cgstAmount: 0,
        sgstAmount: 0,
        igstAmount: 0,
        cessAmount: 0,
        totalTax: 0,
      };
      acc.totalQty = roundCurrency(acc.totalQty + row.totalQty);
      acc.taxableValue = roundCurrency(acc.taxableValue + row.taxableValue);
      acc.cgstAmount = roundCurrency(acc.cgstAmount + row.cgstAmount);
      acc.sgstAmount = roundCurrency(acc.sgstAmount + row.sgstAmount);
      acc.igstAmount = roundCurrency(acc.igstAmount + row.igstAmount);
      acc.cessAmount = roundCurrency(acc.cessAmount + row.cessAmount);
      acc.totalTax = roundCurrency(acc.totalTax + row.totalTax);
      grouped.set(key, acc);
    }
  }

  return toCsv(
    ['HSN', 'Rate', 'Total Quantity', 'Taxable Value', 'IGST', 'CGST', 'SGST', 'Cess', 'Total Tax'],
    Array.from(grouped.values()).map((row) => [
      row.hsnCode,
      row.gstRatePercent,
      row.totalQty,
      row.taxableValue.toFixed(2),
      row.igstAmount.toFixed(2),
      row.cgstAmount.toFixed(2),
      row.sgstAmount.toFixed(2),
      row.cessAmount.toFixed(2),
      row.totalTax.toFixed(2),
    ]),
  );
};

export const buildGstr1CdnrCsv = (notes: GstrCreditNoteRecord[]): string =>
  toCsv(
    ['GSTIN/UIN', 'Credit Note No.', 'Date', 'Original Invoice No.', 'POS', 'Rate', 'Taxable', 'Note Value', 'Reason'],
    notes.map((note) => [
      note.buyerGstin ?? '',
      note.creditNoteNumber,
      note.issuedDate,
      note.originalInvoiceNumber,
      note.placeOfSupplyStateCode,
      note.gstRatePercent,
      note.taxableTotal.toFixed(2),
      note.grandTotal.toFixed(2),
      note.reason,
    ]),
  );

export const computeDayEndSummary = (
  invoices: Array<{ counterId: string; grandTotal: number }>,
  payments: DayEndPaymentRow[],
): DayEndSummary => {
  const summary: DayEndSummary = {
    invoiceCount: invoices.length,
    grossSales: 0,
    totalCash: 0,
    totalUpi: 0,
    totalNeft: 0,
    totalCheque: 0,
    totalCard: 0,
    totalCollected: 0,
    totalCreditSales: 0,
    byCounter: {},
  };

  for (const inv of invoices) {
    summary.grossSales = roundCurrency(summary.grossSales + inv.grandTotal);
    summary.byCounter[inv.counterId] = roundCurrency(
      (summary.byCounter[inv.counterId] ?? 0) + inv.grandTotal,
    );
  }

  for (const pay of payments) {
    summary.totalCollected = roundCurrency(summary.totalCollected + pay.amount);
    if (pay.mode === 'CASH') summary.totalCash = roundCurrency(summary.totalCash + pay.amount);
    if (pay.mode === 'UPI') summary.totalUpi = roundCurrency(summary.totalUpi + pay.amount);
    if (pay.mode === 'NEFT') summary.totalNeft = roundCurrency(summary.totalNeft + pay.amount);
    if (pay.mode === 'CHEQUE') summary.totalCheque = roundCurrency(summary.totalCheque + pay.amount);
    if (pay.mode === 'CARD') summary.totalCard = roundCurrency(summary.totalCard + pay.amount);
  }

  summary.totalCreditSales = roundCurrency(
    Math.max(0, summary.grossSales - summary.totalCollected),
  );
  return summary;
};
