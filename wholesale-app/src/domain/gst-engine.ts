import { GST_STATE_CODES } from 'src/domain/gst-states';

const GSTIN_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export const ALLOWED_GST_SLABS = [0, 5, 12, 18, 28] as const;

export type GstLineInput = {
  hsnCode: string;
  qty: number;
  unitRate: number;
  discountPercent?: number;
  discountAmount?: number;
  gstRatePercent: number;
  cessPercent?: number;
};

export type GstLineResult = {
  hsnCode: string;
  grossAmount: number;
  discountAmount: number;
  taxableValue: number;
  gstRatePercent: number;
  cessPercent: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  cessAmount: number;
  taxTotal: number;
  lineTotal: number;
};

export type HsnSummaryRow = {
  hsnCode: string;
  gstRatePercent: number;
  totalQty: number;
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  cessAmount: number;
  totalTax: number;
};

export type GstInvoiceTotals = {
  isInterState: boolean;
  lines: GstLineResult[];
  hsnSummary: HsnSummaryRow[];
  taxableTotal: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  cessTotal: number;
  subTotalBeforeRoundOff: number;
  roundOff: number;
  grandTotal: number;
};

export const roundCurrency = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export const computeGstinCheckChar = (firstFourteen: string): string => {
  const input = firstFourteen.toUpperCase();
  let factor = 2;
  let sum = 0;

  for (let index = input.length - 1; index >= 0; index -= 1) {
    const codePoint = GSTIN_ALPHABET.indexOf(input[index]);
    if (codePoint === -1) {
      throw new Error(`Invalid GSTIN character: ${input[index]}`);
    }
    let addend = factor * codePoint;
    factor = factor === 2 ? 1 : 2;
    addend = Math.floor(addend / 36) + (addend % 36);
    sum += addend;
  }

  const checkCodePoint = (36 - (sum % 36)) % 36;
  return GSTIN_ALPHABET[checkCodePoint];
};

export const isValidGstin = (rawGstin: string): boolean => {
  const gstin = rawGstin.trim().toUpperCase();
  if (!GSTIN_REGEX.test(gstin)) {
    return false;
  }
  const stateCode = gstin.slice(0, 2);
  if (!(stateCode in GST_STATE_CODES)) {
    return false;
  }
  return computeGstinCheckChar(gstin.slice(0, 14)) === gstin[14];
};

export const extractStateCodeFromGstin = (
  rawGstin: string,
): string | undefined => {
  const gstin = rawGstin.trim().toUpperCase();
  if (gstin.length < 2) {
    return undefined;
  }
  const code = gstin.slice(0, 2);
  return code in GST_STATE_CODES ? code : undefined;
};

export const isInterStateSupply = (
  shopStateCode: string,
  placeOfSupplyStateCode: string,
): boolean => {
  const origin = shopStateCode.trim().padStart(2, '0');
  const destination = placeOfSupplyStateCode.trim().padStart(2, '0');
  return origin !== destination;
};

export const calculateGstLine = (
  input: GstLineInput,
  isInterState: boolean,
): GstLineResult => {
  if (input.qty < 0) {
    throw new Error('Quantity cannot be negative');
  }
  if (input.unitRate < 0) {
    throw new Error('Unit rate cannot be negative');
  }
  if (input.gstRatePercent < 0 || input.gstRatePercent > 100) {
    throw new Error(`Invalid GST rate: ${input.gstRatePercent}`);
  }

  const grossAmount = roundCurrency(input.qty * input.unitRate);
  const percentDiscount = input.discountPercent
    ? roundCurrency((grossAmount * input.discountPercent) / 100)
    : 0;
  const flatDiscount = input.discountAmount ? roundCurrency(input.discountAmount) : 0;
  const discountAmount = Math.min(grossAmount, roundCurrency(percentDiscount + flatDiscount));
  const taxableValue = roundCurrency(grossAmount - discountAmount);

  const cessPercent = input.cessPercent ?? 0;
  const cessAmount = roundCurrency((taxableValue * cessPercent) / 100);

  let cgstAmount = 0;
  let sgstAmount = 0;
  let igstAmount = 0;

  if (isInterState) {
    igstAmount = roundCurrency((taxableValue * input.gstRatePercent) / 100);
  } else {
    // Split CGST and SGST evenly at half-rate per Indian GST rules.
    const halfRate = input.gstRatePercent / 2;
    cgstAmount = roundCurrency((taxableValue * halfRate) / 100);
    sgstAmount = roundCurrency((taxableValue * halfRate) / 100);
  }

  const taxTotal = roundCurrency(cgstAmount + sgstAmount + igstAmount + cessAmount);
  const lineTotal = roundCurrency(taxableValue + taxTotal);

  return {
    hsnCode: input.hsnCode.trim(),
    grossAmount,
    discountAmount,
    taxableValue,
    gstRatePercent: input.gstRatePercent,
    cessPercent,
    cgstAmount,
    sgstAmount,
    igstAmount,
    cessAmount,
    taxTotal,
    lineTotal,
  };
};

export const calculateGstInvoice = (
  lines: GstLineInput[],
  shopStateCode: string,
  placeOfSupplyStateCode: string,
): GstInvoiceTotals => {
  const interState = isInterStateSupply(shopStateCode, placeOfSupplyStateCode);
  const calculatedLines = lines.map((line) => calculateGstLine(line, interState));

  const hsnMap = new Map<string, HsnSummaryRow>();
  let taxableTotal = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;
  let cessTotal = 0;

  calculatedLines.forEach((line, idx) => {
    taxableTotal += line.taxableValue;
    cgstTotal += line.cgstAmount;
    sgstTotal += line.sgstAmount;
    igstTotal += line.igstAmount;
    cessTotal += line.cessAmount;

    const key = `${line.hsnCode}|${line.gstRatePercent}`;
    const existing = hsnMap.get(key) ?? {
      hsnCode: line.hsnCode,
      gstRatePercent: line.gstRatePercent,
      totalQty: 0,
      taxableValue: 0,
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: 0,
      cessAmount: 0,
      totalTax: 0,
    };
    existing.totalQty = roundCurrency(existing.totalQty + lines[idx].qty);
    existing.taxableValue = roundCurrency(existing.taxableValue + line.taxableValue);
    existing.cgstAmount = roundCurrency(existing.cgstAmount + line.cgstAmount);
    existing.sgstAmount = roundCurrency(existing.sgstAmount + line.sgstAmount);
    existing.igstAmount = roundCurrency(existing.igstAmount + line.igstAmount);
    existing.cessAmount = roundCurrency(existing.cessAmount + line.cessAmount);
    existing.totalTax = roundCurrency(
      existing.cgstAmount + existing.sgstAmount + existing.igstAmount + existing.cessAmount,
    );
    hsnMap.set(key, existing);
  });

  taxableTotal = roundCurrency(taxableTotal);
  cgstTotal = roundCurrency(cgstTotal);
  sgstTotal = roundCurrency(sgstTotal);
  igstTotal = roundCurrency(igstTotal);
  cessTotal = roundCurrency(cessTotal);

  const subTotalBeforeRoundOff = roundCurrency(
    taxableTotal + cgstTotal + sgstTotal + igstTotal + cessTotal,
  );
  const grandTotal = Math.round(subTotalBeforeRoundOff);
  const roundOff = roundCurrency(grandTotal - subTotalBeforeRoundOff);

  return {
    isInterState: interState,
    lines: calculatedLines,
    hsnSummary: Array.from(hsnMap.values()),
    taxableTotal,
    cgstTotal,
    sgstTotal,
    igstTotal,
    cessTotal,
    subTotalBeforeRoundOff,
    roundOff,
    grandTotal,
  };
};

// Indian financial year runs April 1 through March 31 (e.g., '2026-27').
export const getIndianFinancialYear = (date: Date): string => {
  const year = date.getUTCFullYear();
  const monthZeroBased = date.getUTCMonth();
  const startYear = monthZeroBased >= 3 ? year : year - 1;
  const endShort = String((startYear + 1) % 100).padStart(2, '0');
  return `${startYear}-${endShort}`;
};

export const formatInvoiceNumber = (
  prefix: string,
  sequenceNumber: number,
  padLength = 5,
): string => `${prefix}${String(sequenceNumber).padStart(padLength, '0')}`;

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];
const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

const twoDigitsToWords = (num: number): string => {
  if (num < 20) {
    return ONES[num];
  }
  const ten = Math.floor(num / 10);
  const one = num % 10;
  return one > 0 ? `${TENS[ten]} ${ONES[one]}` : TENS[ten];
};

const threeDigitsToWords = (num: number): string => {
  const hundred = Math.floor(num / 100);
  const remainder = num % 100;
  const parts: string[] = [];
  if (hundred > 0) {
    parts.push(`${ONES[hundred]} Hundred`);
  }
  if (remainder > 0) {
    parts.push(twoDigitsToWords(remainder));
  }
  return parts.join(' ');
};

export const amountToIndianWords = (amount: number): string => {
  const rounded = roundCurrency(Math.abs(amount));
  const rupees = Math.floor(rounded);
  const paise = Math.round((rounded - rupees) * 100);

  const integerParts: string[] = [];
  let remaining = rupees;

  const crore = Math.floor(remaining / 10000000);
  remaining %= 10000000;
  const lakh = Math.floor(remaining / 100000);
  remaining %= 100000;
  const thousand = Math.floor(remaining / 1000);
  remaining %= 1000;

  if (crore > 0) {
    integerParts.push(`${threeDigitsToWords(crore)} Crore`);
  }
  if (lakh > 0) {
    integerParts.push(`${twoDigitsToWords(lakh)} Lakh`);
  }
  if (thousand > 0) {
    integerParts.push(`${twoDigitsToWords(thousand)} Thousand`);
  }
  if (remaining > 0) {
    integerParts.push(threeDigitsToWords(remaining));
  }

  const rupeeText = integerParts.length > 0 ? integerParts.join(' ') : 'Zero';
  const paiseText = paise > 0 ? ` and ${twoDigitsToWords(paise)} Paise` : '';
  const sign = amount < 0 ? 'Minus ' : '';
  return `${sign}Rupees ${rupeeText}${paiseText} Only`;
};
