import { roundCurrency } from 'src/domain/gst-engine';

export type LedgerEntryInput = {
  id: string;
  debitAmount: number;
  creditAmount: number;
  entryDateIso: string;
};

export type LedgerEntryWithBalance = LedgerEntryInput & {
  runningBalance: number;
};

export type OpenInvoice = {
  id: string;
  invoiceNumber: string;
  dueDateIso: string;
  balanceDue: number;
};

export type AgingBuckets = {
  current: number;
  days1To30: number;
  days31To60: number;
  days61To90: number;
  days90Plus: number;
  totalOutstanding: number;
  maxOverdueDays: number;
};

export type CreditCheckResult = {
  allowed: boolean;
  requiresManagerOverride: boolean;
  projectedBalance: number;
  creditLimitExceededBy: number;
  overdueAmount: number;
  maxOverdueDays: number;
  reasons: string[];
};

export type PaymentAllocationItem = {
  invoiceId: string;
  invoiceNumber: string;
  allocatedAmount: number;
  remainingBalance: number;
};

export const computeRunningBalances = (
  entries: LedgerEntryInput[],
  openingBalance = 0,
): LedgerEntryWithBalance[] => {
  const ordered = [...entries].sort((left, right) =>
    left.entryDateIso.localeCompare(right.entryDateIso),
  );
  let balance = roundCurrency(openingBalance);

  return ordered.map((entry) => {
    balance = roundCurrency(balance + entry.debitAmount - entry.creditAmount);
    return { ...entry, runningBalance: balance };
  });
};

export const computeAgingBuckets = (
  openInvoices: OpenInvoice[],
  asOfDateIso: string,
): AgingBuckets => {
  const asOfMs = Date.parse(asOfDateIso.slice(0, 10));
  const buckets: AgingBuckets = {
    current: 0,
    days1To30: 0,
    days31To60: 0,
    days61To90: 0,
    days90Plus: 0,
    totalOutstanding: 0,
    maxOverdueDays: 0,
  };

  for (const invoice of openInvoices) {
    if (invoice.balanceDue <= 0) {
      continue;
    }
    const dueMs = Date.parse(invoice.dueDateIso.slice(0, 10));
    const overdueDays = Math.floor((asOfMs - dueMs) / (1000 * 60 * 60 * 24));
    buckets.totalOutstanding = roundCurrency(
      buckets.totalOutstanding + invoice.balanceDue,
    );

    if (overdueDays <= 0) {
      buckets.current = roundCurrency(buckets.current + invoice.balanceDue);
    } else if (overdueDays <= 30) {
      buckets.days1To30 = roundCurrency(buckets.days1To30 + invoice.balanceDue);
    } else if (overdueDays <= 60) {
      buckets.days31To60 = roundCurrency(buckets.days31To60 + invoice.balanceDue);
    } else if (overdueDays <= 90) {
      buckets.days61To90 = roundCurrency(buckets.days61To90 + invoice.balanceDue);
    } else {
      buckets.days90Plus = roundCurrency(buckets.days90Plus + invoice.balanceDue);
    }

    if (overdueDays > buckets.maxOverdueDays) {
      buckets.maxOverdueDays = overdueDays;
    }
  }

  return buckets;
};

export const evaluateRetailerCredit = (params: {
  currentBalance: number;
  newCreditAmount: number;
  creditLimit: number;
  openInvoices: OpenInvoice[];
  asOfDateIso: string;
}): CreditCheckResult => {
  const projectedBalance = roundCurrency(
    params.currentBalance + params.newCreditAmount,
  );
  const aging = computeAgingBuckets(params.openInvoices, params.asOfDateIso);
  const overdueAmount = roundCurrency(
    aging.days1To30 + aging.days31To60 + aging.days61To90 + aging.days90Plus,
  );
  const creditLimitExceededBy =
    params.creditLimit > 0 && projectedBalance > params.creditLimit
      ? roundCurrency(projectedBalance - params.creditLimit)
      : 0;

  const reasons: string[] = [];
  if (creditLimitExceededBy > 0) {
    reasons.push(`Credit limit exceeded by INR ${creditLimitExceededBy}`);
  }
  if (overdueAmount > 0) {
    reasons.push(
      `Overdue balance of INR ${overdueAmount} (max ${aging.maxOverdueDays} days)`,
    );
  }

  const requiresManagerOverride = reasons.length > 0;
  return {
    allowed: !requiresManagerOverride,
    requiresManagerOverride,
    projectedBalance,
    creditLimitExceededBy,
    overdueAmount,
    maxOverdueDays: aging.maxOverdueDays,
    reasons,
  };
};

// Allocate a received payment oldest-due-first (FIFO) across unpaid invoices.
export const allocatePaymentFifo = (
  openInvoices: OpenInvoice[],
  paymentAmount: number,
): { allocations: PaymentAllocationItem[]; unallocatedAmount: number } => {
  if (paymentAmount <= 0) {
    throw new Error('Payment amount must be positive');
  }

  const ordered = [...openInvoices]
    .filter((invoice) => invoice.balanceDue > 0)
    .sort((left, right) => left.dueDateIso.localeCompare(right.dueDateIso));

  let remaining = roundCurrency(paymentAmount);
  const allocations: PaymentAllocationItem[] = [];

  for (const invoice of ordered) {
    if (remaining <= 0) {
      break;
    }
    const applied = roundCurrency(Math.min(invoice.balanceDue, remaining));
    allocations.push({
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      allocatedAmount: applied,
      remainingBalance: roundCurrency(invoice.balanceDue - applied),
    });
    remaining = roundCurrency(remaining - applied);
  }

  return { allocations, unallocatedAmount: remaining };
};
