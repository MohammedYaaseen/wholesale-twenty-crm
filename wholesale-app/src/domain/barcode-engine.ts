export const computeEan13CheckDigit = (twelveDigits: string): string => {
  if (!/^[0-9]{12}$/.test(twelveDigits)) {
    throw new Error('EAN-13 base must be exactly 12 digits');
  }
  let sum = 0;
  for (let index = 0; index < 12; index += 1) {
    const digit = Number(twelveDigits[index]);
    sum += index % 2 === 0 ? digit : digit * 3;
  }
  return String((10 - (sum % 10)) % 10);
};

export const isValidEan13 = (barcode: string): boolean => {
  const cleaned = barcode.trim();
  if (!/^[0-9]{13}$/.test(cleaned)) {
    return false;
  }
  return computeEan13CheckDigit(cleaned.slice(0, 12)) === cleaned[12];
};

// Prefix 200-299 is reserved by GS1 for in-store internal barcodes.
export const generateInternalEan13 = (sequenceNumber: number): string => {
  const body = String(sequenceNumber).padStart(9, '0').slice(-9);
  const base = `200${body}`;
  return `${base}${computeEan13CheckDigit(base)}`;
};

export type ScannerBufferState = {
  buffer: string;
  lastKeyTimeMs: number;
  burstKeyCount: number;
};

export type ScannerProcessResult = {
  nextState: ScannerBufferState;
  scannedBarcode?: string;
};

// USB HID barcode scanners type rapidly (< maxIntervalMs between chars) and end with Enter.
export const processKeyboardWedgeKey = (params: {
  state: ScannerBufferState;
  key: string;
  timestampMs: number;
  maxIntervalMs?: number;
  minBarcodeLength?: number;
}): ScannerProcessResult => {
  const maxIntervalMs = params.maxIntervalMs ?? 50;
  const minBarcodeLength = params.minBarcodeLength ?? 4;
  const gap = params.timestampMs - params.state.lastKeyTimeMs;

  if (params.key === 'Enter') {
    const isValidScan =
      params.state.buffer.length >= minBarcodeLength &&
      params.state.burstKeyCount >= minBarcodeLength - 1 &&
      gap <= maxIntervalMs * 2;
    const scannedBarcode = isValidScan ? params.state.buffer.trim() : undefined;
    return {
      nextState: { buffer: '', lastKeyTimeMs: params.timestampMs, burstKeyCount: 0 },
      scannedBarcode,
    };
  }

  if (params.key.length !== 1) {
    return { nextState: params.state };
  }

  const isBurst = params.state.lastKeyTimeMs > 0 && gap <= maxIntervalMs;
  if (!isBurst) {
    return {
      nextState: {
        buffer: params.key,
        lastKeyTimeMs: params.timestampMs,
        burstKeyCount: 0,
      },
    };
  }

  return {
    nextState: {
      buffer: params.state.buffer + params.key,
      lastKeyTimeMs: params.timestampMs,
      burstKeyCount: params.state.burstKeyCount + 1,
    },
  };
};

// Produces a ZPL II thermal sticker label payload (50mm x 25mm at 203 dpi).
export const buildZplBarcodeLabel = (params: {
  shopName: string;
  productName: string;
  barcode: string;
  mrp: number;
  batchNumber?: string;
  expiryDate?: string;
}): string => {
  const sanitize = (value: string) => value.replace(/[\^~]/g, '');
  const title = sanitize(params.productName).slice(0, 26);
  const shop = sanitize(params.shopName).slice(0, 24);
  const meta = [
    params.batchNumber ? `B:${sanitize(params.batchNumber)}` : '',
    params.expiryDate ? `Exp:${sanitize(params.expiryDate)}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return [
    '^XA',
    '^PW400',
    '^LL200',
    `^FO16,12^A0N,20,20^FD${shop}^FS`,
    `^FO16,38^A0N,22,22^FD${title}^FS`,
    `^FO16,66^BY2,2,58^BCN,58,Y,N,N^FD${sanitize(params.barcode)}^FS`,
    `^FO16,154^A0N,22,22^FDMRP Rs.${params.mrp.toFixed(2)}^FS`,
    meta ? `^FO196,156^A0N,18,18^FD${meta}^FS` : '',
    '^XZ',
  ]
    .filter(Boolean)
    .join('\n');
};
