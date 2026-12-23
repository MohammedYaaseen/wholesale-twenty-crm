import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';

import { calculateGstInvoice } from 'src/domain/gst-engine';
import { computeAgingBuckets, computeRunningBalances } from 'src/domain/ledger-engine';
import {
  buildUpiPaymentUri,
  generateGstInvoiceA4Pdf,
  generateLedgerStatementPdf,
  generatePurchaseOrderPdf,
  generateThermal80mmPdf,
} from 'src/domain/pdf-invoice-engine';

const SHOP = {
  legalName: 'Sri Lakshmi Wholesale Traders',
  gstin: '33ABCDE1234F1Z5',
  stateCode: '33',
  address: '12 Market Road, Chennai 600001',
  phone: '9876543210',
  bankDetails: 'HDFC Bank A/C 1234567890 IFSC HDFC0001234',
  upiVpa: 'srilakshmi@upi',
};

const BUYER = {
  name: 'Balaji Super Mart',
  gstin: '33XYZAB1234C1Z2',
  stateCode: '33',
  address: '45 Anna Salai, Chennai',
  phone: '9840011223',
};

describe('pdf-invoice-engine', () => {
  it('generates valid offline A4 GST Tax Invoice and 80mm thermal PDFs', async () => {
    const totals = calculateGstInvoice(
      [
        { hsnCode: '1006', qty: 10, unitRate: 500, discountPercent: 5, gstRatePercent: 5 },
        { hsnCode: '3401', qty: 2, unitRate: 250, gstRatePercent: 18 },
      ],
      '33',
      '33',
    );
    const input = {
      shop: SHOP,
      buyer: BUYER,
      invoiceNumber: 'SD/26-27/00001',
      invoiceDate: '2026-12-23',
      dueDate: '2027-01-22',
      counterId: 'C1',
      placeOfSupplyStateCode: '33',
      lines: [
        {
          name: 'Basmati Rice 25kg',
          batchNumber: 'BR-2601',
          hsnCode: '1006',
          qty: 10,
          unitCode: 'BAG',
          unitRate: 500,
          discountAmount: 250,
          taxableValue: 4750,
          gstRatePercent: 5,
          lineTotal: totals.lines[0].lineTotal,
        },
        {
          name: 'Detergent Box ₹250',
          hsnCode: '3401',
          qty: 2,
          unitCode: 'BOX',
          unitRate: 250,
          discountAmount: 0,
          taxableValue: 500,
          gstRatePercent: 18,
          lineTotal: totals.lines[1].lineTotal,
        },
      ],
      totals,
      paidAmount: 2000,
      balanceDue: totals.grandTotal - 2000,
    };

    const a4Bytes = await generateGstInvoiceA4Pdf(input);
    const a4Doc = await PDFDocument.load(a4Bytes);
    expect(a4Doc.getPageCount()).toBe(1);
    expect(Buffer.from(a4Bytes.slice(0, 5)).toString('ascii')).toBe('%PDF-');

    const thermalBytes = await generateThermal80mmPdf(input);
    const thermalDoc = await PDFDocument.load(thermalBytes);
    expect(thermalDoc.getPageCount()).toBe(1);
    expect(thermalDoc.getPage(0).getWidth()).toBeCloseTo(226.77, 1);

    const upiUri = buildUpiPaymentUri({
      upiVpa: 'srilakshmi@upi',
      payeeName: 'Sri Lakshmi Traders',
      amount: 3578,
      invoiceNumber: 'SD/26-27/00001',
    });
    expect(upiUri).toContain('pa=srilakshmi%40upi');
    expect(upiUri).toContain('am=3578.00');
    expect(upiUri).toContain('cu=INR');
  });

  it('generates valid ledger statement and purchase order PDFs', async () => {
    const entries = computeRunningBalances(
      [{ id: '1', debitAmount: 10000, creditAmount: 0, entryDateIso: '2026-12-01' }],
      2000,
    );
    const ledgerBytes = await generateLedgerStatementPdf({
      shop: SHOP,
      party: BUYER,
      periodLabel: 'Dec 2026',
      openingBalance: 2000,
      entries: entries.map((e) => ({ ...e, particulars: 'Sales Invoice', refNo: 'SD/26-27/00001' })),
      closingBalance: 12000,
      aging: computeAgingBuckets(
        [{ id: 'i1', invoiceNumber: 'SD/26-27/00001', dueDateIso: '2026-12-10', balanceDue: 10000 }],
        '2026-12-23',
      ),
    });
    expect((await PDFDocument.load(ledgerBytes)).getPageCount()).toBe(1);

    const poBytes = await generatePurchaseOrderPdf({
      shop: SHOP,
      supplier: { name: 'ABC Mills', stateCode: '27', gstin: '27ABCDE1234F1Z1' },
      poNumber: 'PO/26-27/00012',
      orderDate: '2026-12-23',
      expectedDate: '2026-12-30',
      lines: [
        { name: 'Rice Bag 25kg', hsnCode: '1006', orderedQty: 50, unitCode: 'BAG', unitRate: 450, gstRatePercent: 5, lineTotal: 23625 },
      ],
      taxableTotal: 22500,
      taxTotal: 1125,
      grandTotal: 23625,
    });
    expect((await PDFDocument.load(poBytes)).getPageCount()).toBe(1);
  });
});
