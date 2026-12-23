import {
  allocateStockBatches,
  type AllocatableBatch,
  type BatchAllocationItem,
  type BatchAllocationStrategy,
} from 'src/domain/batch-allocator';
import {
  calculateGstInvoice,
  formatInvoiceNumber,
  roundCurrency,
  type GstInvoiceTotals,
} from 'src/domain/gst-engine';
import {
  evaluateRetailerCredit,
  type CreditCheckResult,
  type OpenInvoice,
} from 'src/domain/ledger-engine';
import {
  resolveWholesalePrice,
  type PricingRule,
  type UnitConversionRule,
} from 'src/domain/pricing-engine';
import {
  buildInvoiceWhatsAppMessage,
  buildWhatsAppClickToChatUrl,
} from 'src/domain/whatsapp-builder';

export type PostInvoiceLineInput = {
  productId: string;
  productName: string;
  hsnCode: string;
  qty: number;
  unitCode: string;
  baseUnitCode: string;
  defaultBaseWholesaleRate: number;
  gstRatePercent: number;
  cessPercent?: number;
  overrideDiscountPercent?: number;
  preferredBatchId?: string;
  conversions?: UnitConversionRule[];
  pricingRules?: PricingRule[];
  batches: AllocatableBatch[];
};

export type SplitPaymentInput = {
  mode: 'CASH' | 'UPI' | 'NEFT' | 'CHEQUE' | 'CARD';
  amount: number;
  referenceUtr?: string;
};

export type PostedLinePlan = {
  productId: string;
  productName: string;
  unitCode: string;
  qty: number;
  baseQty: number;
  unitRate: number;
  discountPercent: number;
  priceSource: string;
  batchAllocations: BatchAllocationItem[];
};

export type PostInvoicePlan = {
  invoiceNumber: string;
  nextSeriesNumber: number;
  lines: PostedLinePlan[];
  gstTotals: GstInvoiceTotals;
  paidAmount: number;
  balanceDue: number;
  paymentStatus: 'PAID' | 'PARTIAL' | 'UNPAID';
  creditCheck: CreditCheckResult;
  stockMovements: Array<{
    batchId: string;
    batchNumber: string;
    movementType: 'OUT_SALE';
    qtyDelta: number;
    referenceNumber: string;
  }>;
  ledgerEntries: Array<{
    entryType: 'DEBIT_INVOICE' | 'CREDIT_PAYMENT';
    debitAmount: number;
    creditAmount: number;
    referenceNumber: string;
  }>;
  whatsappUrl?: string;
};

// Orchestrates pricing, FEFO/FIFO batching, GST, credit checks, and ledger posting atomically.
export const planCounterInvoicePost = (params: {
  shopName: string;
  shopStateCode: string;
  shopUpiVpa?: string;
  seriesPrefix: string;
  seriesNextNumber: number;
  seriesPadLength?: number;
  invoiceDateIso: string;
  buyerId: string;
  buyerName: string;
  buyerStateCode: string;
  buyerTierCode?: string;
  buyerWhatsAppPhone?: string;
  buyerCurrentBalance: number;
  buyerCreditLimit: number;
  buyerOpenInvoices: OpenInvoice[];
  managerOverrideApproved?: boolean;
  allowNegativeStock?: boolean;
  batchStrategy?: BatchAllocationStrategy;
  lines: PostInvoiceLineInput[];
  payments: SplitPaymentInput[];
}): PostInvoicePlan => {
  if (params.lines.length === 0) {
    throw new Error('Cannot post an empty invoice');
  }

  const invoiceNumber = formatInvoiceNumber(
    params.seriesPrefix,
    params.seriesNextNumber,
    params.seriesPadLength ?? 5,
  );

  const linePlans: PostedLinePlan[] = [];
  const stockMovements: PostInvoicePlan['stockMovements'] = [];

  const gstInputs = params.lines.map((line) => {
    const resolved = resolveWholesalePrice({
      qty: line.qty,
      unitCode: line.unitCode,
      baseUnitCode: line.baseUnitCode,
      defaultBaseWholesaleRate: line.defaultBaseWholesaleRate,
      conversions: line.conversions,
      rules: line.pricingRules,
      buyerId: params.buyerId,
      retailerTierCode: params.buyerTierCode,
    });

    const discountPercent =
      line.overrideDiscountPercent !== undefined
        ? line.overrideDiscountPercent
        : resolved.discountPercent;

    const batchResult = allocateStockBatches({
      batches: line.batches,
      requestedQty: resolved.baseQty,
      strategy: params.batchStrategy ?? 'FEFO',
      asOfDateIso: params.invoiceDateIso,
      preferredBatchId: line.preferredBatchId,
      allowNegativeStock: params.allowNegativeStock,
    });

    linePlans.push({
      productId: line.productId,
      productName: line.productName,
      unitCode: line.unitCode,
      qty: line.qty,
      baseQty: resolved.baseQty,
      unitRate: resolved.unitRate,
      discountPercent,
      priceSource: resolved.source,
      batchAllocations: batchResult.allocations,
    });

    for (const allocation of batchResult.allocations) {
      stockMovements.push({
        batchId: allocation.batchId,
        batchNumber: allocation.batchNumber,
        movementType: 'OUT_SALE',
        qtyDelta: -allocation.qtyAllocated,
        referenceNumber: invoiceNumber,
      });
    }

    return {
      hsnCode: line.hsnCode,
      qty: line.qty,
      unitRate: resolved.unitRate,
      discountPercent,
      gstRatePercent: line.gstRatePercent,
      cessPercent: line.cessPercent,
    };
  });

  const gstTotals = calculateGstInvoice(
    gstInputs,
    params.shopStateCode,
    params.buyerStateCode,
  );

  const paidAmount = roundCurrency(
    params.payments.reduce((sum, pay) => sum + Math.max(0, pay.amount), 0),
  );
  const balanceDue = roundCurrency(Math.max(0, gstTotals.grandTotal - paidAmount));
  const paymentStatus: PostInvoicePlan['paymentStatus'] =
    balanceDue === 0 ? 'PAID' : paidAmount > 0 ? 'PARTIAL' : 'UNPAID';

  const creditCheck = evaluateRetailerCredit({
    currentBalance: params.buyerCurrentBalance,
    newCreditAmount: balanceDue,
    creditLimit: params.buyerCreditLimit,
    openInvoices: params.buyerOpenInvoices,
    asOfDateIso: params.invoiceDateIso,
  });

  if (creditCheck.requiresManagerOverride && !params.managerOverrideApproved) {
    throw new Error(
      `Credit check requires manager override: ${creditCheck.reasons.join('; ')}`,
    );
  }

  const ledgerEntries: PostInvoicePlan['ledgerEntries'] = [
    {
      entryType: 'DEBIT_INVOICE',
      debitAmount: gstTotals.grandTotal,
      creditAmount: 0,
      referenceNumber: invoiceNumber,
    },
  ];
  if (paidAmount > 0) {
    ledgerEntries.push({
      entryType: 'CREDIT_PAYMENT',
      debitAmount: 0,
      creditAmount: Math.min(paidAmount, gstTotals.grandTotal),
      referenceNumber: invoiceNumber,
    });
  }

  let whatsappUrl: string | undefined;
  if (params.buyerWhatsAppPhone) {
    const message = buildInvoiceWhatsAppMessage({
      shopName: params.shopName,
      retailerName: params.buyerName,
      invoiceNumber,
      invoiceDate: params.invoiceDateIso.slice(0, 10),
      grandTotal: gstTotals.grandTotal,
      balanceDue,
      upiVpa: params.shopUpiVpa,
    });
    whatsappUrl = buildWhatsAppClickToChatUrl(params.buyerWhatsAppPhone, message);
  }

  return {
    invoiceNumber,
    nextSeriesNumber: params.seriesNextNumber + 1,
    lines: linePlans,
    gstTotals,
    paidAmount,
    balanceDue,
    paymentStatus,
    creditCheck,
    stockMovements,
    ledgerEntries,
    whatsappUrl,
  };
};
