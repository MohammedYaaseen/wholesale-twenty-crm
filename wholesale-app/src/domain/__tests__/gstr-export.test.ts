import { describe, expect, it } from 'vitest';

import {
  buildGstr1B2bCsv,
  buildGstr1B2csCsv,
  buildGstr1CdnrCsv,
  buildGstr1HsnCsv,
  computeDayEndSummary,
} from 'src/domain/gstr-export';

describe('gstr-export', () => {
  it('generates GSTR-1 B2B, B2CS, HSN, and CDNR CSV outputs', () => {
    const invoices = [
      {
        invoiceNumber: 'SD/26-27/00001',
        invoiceDate: '2026-12-23',
        buyerName: 'Balaji, Stores',
        buyerGstin: '33ABCDE1234F1Z5',
        placeOfSupplyStateCode: '33',
        isInterState: false,
        taxableTotal: 1000,
        cgstTotal: 90,
        sgstTotal: 90,
        igstTotal: 0,
        cessTotal: 0,
        grandTotal: 1180,
        hsnRows: [
          { hsnCode: '3401', gstRatePercent: 18, totalQty: 10, taxableValue: 1000, cgstAmount: 90, sgstAmount: 90, igstAmount: 0, cessAmount: 0, totalTax: 180 },
        ],
      },
      {
        invoiceNumber: 'SD/26-27/00002',
        invoiceDate: '2026-12-23',
        buyerName: 'Walk-in',
        placeOfSupplyStateCode: '33',
        isInterState: false,
        taxableTotal: 500,
        cgstTotal: 45,
        sgstTotal: 45,
        igstTotal: 0,
        cessTotal: 0,
        grandTotal: 590,
        hsnRows: [
          { hsnCode: '3401', gstRatePercent: 18, totalQty: 5, taxableValue: 500, cgstAmount: 45, sgstAmount: 45, igstAmount: 0, cessAmount: 0, totalTax: 90 },
        ],
      },
    ];

    const b2b = buildGstr1B2bCsv(invoices);
    expect(b2b).toContain('"Balaji, Stores"');
    expect(b2b).not.toContain('Walk-in');

    const b2cs = buildGstr1B2csCsv(invoices);
    expect(b2cs).toContain('OE-INTRA,33,18,500.00,0.00');

    const hsn = buildGstr1HsnCsv(invoices);
    expect(hsn).toContain('3401,18,15,1500.00,0.00,135.00,135.00,0.00,270.00');

    const cdnr = buildGstr1CdnrCsv([
      {
        creditNoteNumber: 'CN/26-27/00001',
        issuedDate: '2026-12-23',
        originalInvoiceNumber: 'SD/26-27/00001',
        buyerGstin: '33ABCDE1234F1Z5',
        placeOfSupplyStateCode: '33',
        taxableTotal: 100,
        gstRatePercent: 18,
        grandTotal: 118,
        reason: 'Damaged pack',
      },
    ]);
    expect(cdnr).toContain('CN/26-27/00001');
  });

  it('computes day-end counter closing totals', () => {
    const summary = computeDayEndSummary(
      [
        { counterId: 'C1', grandTotal: 1500 },
        { counterId: 'C2', grandTotal: 2500 },
      ],
      [
        { counterId: 'C1', mode: 'CASH', amount: 1000 },
        { counterId: 'C2', mode: 'UPI', amount: 2000 },
      ],
    );
    expect(summary.invoiceCount).toBe(2);
    expect(summary.grossSales).toBe(4000);
    expect(summary.totalCash).toBe(1000);
    expect(summary.totalUpi).toBe(2000);
    expect(summary.totalCollected).toBe(3000);
    expect(summary.totalCreditSales).toBe(1000);
    expect(summary.byCounter).toEqual({ C1: 1500, C2: 2500 });
  });
});
