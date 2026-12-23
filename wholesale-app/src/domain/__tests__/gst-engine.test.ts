import { describe, expect, it } from 'vitest';

import {
  amountToIndianWords,
  calculateGstInvoice,
  computeGstinCheckChar,
  extractStateCodeFromGstin,
  formatInvoiceNumber,
  getIndianFinancialYear,
  isValidGstin,
} from 'src/domain/gst-engine';

describe('gst-engine', () => {
  it('validates GSTIN format, state code, and mod-36 checksum', () => {
    const base = '29ABCDE1234F1Z';
    const validGstin = `${base}${computeGstinCheckChar(base)}`;
    expect(isValidGstin(validGstin)).toBe(true);
    expect(extractStateCodeFromGstin(validGstin)).toBe('29');
    expect(isValidGstin(`${base}0`)).toBe(false);
    expect(isValidGstin('99ABCDE1234F1Z5')).toBe(false);
    expect(isValidGstin('INVALID')).toBe(false);
  });

  it('splits intra-state tax evenly into CGST + SGST and groups HSN summary', () => {
    const invoice = calculateGstInvoice(
      [
        { hsnCode: '1006', qty: 10, unitRate: 500, discountPercent: 10, gstRatePercent: 5 },
        { hsnCode: '1006', qty: 5, unitRate: 400, gstRatePercent: 5 },
        { hsnCode: '3401', qty: 2, unitRate: 250.33, gstRatePercent: 18, cessPercent: 1 },
      ],
      '33',
      '33',
    );

    expect(invoice.isInterState).toBe(false);
    expect(invoice.igstTotal).toBe(0);
    expect(invoice.lines[0].discountAmount).toBe(500);
    expect(invoice.lines[0].taxableValue).toBe(4500);
    expect(invoice.lines[0].cgstAmount).toBe(112.5);
    expect(invoice.lines[0].sgstAmount).toBe(112.5);

    const riceHsn = invoice.hsnSummary.find((row) => row.hsnCode === '1006');
    expect(riceHsn?.totalQty).toBe(15);
    expect(riceHsn?.taxableValue).toBe(6500);
    expect(riceHsn?.totalTax).toBe(325);
    expect(invoice.cessTotal).toBe(5.01);
    expect(Math.abs(invoice.roundOff)).toBeLessThanOrEqual(0.5);
    expect(invoice.grandTotal).toBe(Math.round(invoice.subTotalBeforeRoundOff));
  });

  it('applies IGST for inter-state supplies', () => {
    const invoice = calculateGstInvoice(
      [{ hsnCode: '8517', qty: 4, unitRate: 1000, gstRatePercent: 18 }],
      '33',
      '27',
    );

    expect(invoice.isInterState).toBe(true);
    expect(invoice.cgstTotal).toBe(0);
    expect(invoice.sgstTotal).toBe(0);
    expect(invoice.igstTotal).toBe(720);
    expect(invoice.grandTotal).toBe(4720);
  });

  it('handles Indian financial year rollover and invoice sequence formatting', () => {
    expect(getIndianFinancialYear(new Date('2026-03-31T00:00:00Z'))).toBe('2025-26');
    expect(getIndianFinancialYear(new Date('2026-04-01T00:00:00Z'))).toBe('2026-27');
    expect(formatInvoiceNumber('SD/26-27/', 42)).toBe('SD/26-27/00042');
  });

  it('formats INR amounts in Indian lakh/crore words', () => {
    expect(amountToIndianWords(0)).toBe('Rupees Zero Only');
    expect(amountToIndianWords(125450.75)).toBe(
      'Rupees One Lakh Twenty Five Thousand Four Hundred Fifty and Seventy Five Paise Only',
    );
    expect(amountToIndianWords(20300000)).toBe('Rupees Two Crore Three Lakh Only');
  });
});
