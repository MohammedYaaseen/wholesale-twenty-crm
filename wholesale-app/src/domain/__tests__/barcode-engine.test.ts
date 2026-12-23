import { describe, expect, it } from 'vitest';

import {
  buildZplBarcodeLabel,
  generateInternalEan13,
  isValidEan13,
  processKeyboardWedgeKey,
  type ScannerBufferState,
} from 'src/domain/barcode-engine';

describe('barcode-engine', () => {
  it('generates and validates GS1 in-store EAN-13 barcodes', () => {
    const barcode = generateInternalEan13(42);
    expect(barcode).toHaveLength(13);
    expect(barcode.startsWith('200')).toBe(true);
    expect(isValidEan13(barcode)).toBe(true);
    expect(isValidEan13(`${barcode.slice(0, 12)}${(Number(barcode[12]) + 1) % 10}`)).toBe(false);
  });

  it('distinguishes fast USB HID barcode scans from slow human typing', () => {
    const feed = (keys: string[], stepMs: number): string | undefined => {
      let state: ScannerBufferState = { buffer: '', lastKeyTimeMs: 0, burstKeyCount: 0 };
      let ts = 1000;
      for (const key of keys) {
        const res = processKeyboardWedgeKey({ state, key, timestampMs: ts });
        state = res.nextState;
        if (res.scannedBarcode) {
          return res.scannedBarcode;
        }
        ts += stepMs;
      }
      return undefined;
    };

    expect(feed(['8', '9', '0', '1', '2', '3', 'Enter'], 15)).toBe('890123');
    expect(feed(['8', '9', '0', '1', '2', '3', 'Enter'], 180)).toBeUndefined();
  });

  it('builds a clean ZPL II sticker label stripping control characters', () => {
    const zpl = buildZplBarcodeLabel({
      shopName: 'SimpleDeck^Test',
      productName: 'Basmati Rice 5kg',
      barcode: '8901234567890',
      mrp: 450,
      batchNumber: 'B12',
      expiryDate: '2027-05',
    });
    expect(zpl).toContain('^XA');
    expect(zpl).toContain('^XZ');
    expect(zpl).toContain('SimpleDeckTest');
    expect(zpl).toContain('MRP Rs.450.00');
    expect(zpl).toContain('B:B12 Exp:2027-05');
  });
});
