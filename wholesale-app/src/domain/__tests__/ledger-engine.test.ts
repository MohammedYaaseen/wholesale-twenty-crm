import { describe, expect, it } from 'vitest';

import {
  allocatePaymentFifo,
  computeAgingBuckets,
  computeRunningBalances,
  evaluateRetailerCredit,
} from 'src/domain/ledger-engine';

describe('ledger-engine', () => {
  it('computes chronological running balances from opening balance', () => {
    const rows = computeRunningBalances(
      [
        { id: '2', debitAmount: 0, creditAmount: 3000, entryDateIso: '2026-12-05' },
        { id: '1', debitAmount: 10000, creditAmount: 0, entryDateIso: '2026-12-01' },
      ],
      5000,
    );
    expect(rows.map((row) => [row.id, row.runningBalance])).toEqual([
      ['1', 15000],
      ['2', 12000],
    ]);
  });

  it('classifies aging buckets and flags credit-limit/overdue overrides', () => {
    const openInvoices = [
      { id: 'i1', invoiceNumber: 'INV-1', dueDateIso: '2026-09-01', balanceDue: 4000 },
      { id: 'i2', invoiceNumber: 'INV-2', dueDateIso: '2026-12-01', balanceDue: 6000 },
      { id: 'i3', invoiceNumber: 'INV-3', dueDateIso: '2026-12-30', balanceDue: 5000 },
    ];
    const aging = computeAgingBuckets(openInvoices, '2026-12-23');
    expect(aging.current).toBe(5000);
    expect(aging.days1To30).toBe(6000);
    expect(aging.days90Plus).toBe(4000);
    expect(aging.totalOutstanding).toBe(15000);
    expect(aging.maxOverdueDays).toBe(113);

    const check = evaluateRetailerCredit({
      currentBalance: 15000,
      newCreditAmount: 10000,
      creditLimit: 20000,
      openInvoices,
      asOfDateIso: '2026-12-23',
    });
    expect(check.allowed).toBe(false);
    expect(check.requiresManagerOverride).toBe(true);
    expect(check.creditLimitExceededBy).toBe(5000);
    expect(check.overdueAmount).toBe(10000);
  });

  it('allocates receipts oldest-due-first (FIFO)', () => {
    const result = allocatePaymentFifo(
      [
        { id: 'i2', invoiceNumber: 'INV-2', dueDateIso: '2026-12-01', balanceDue: 6000 },
        { id: 'i1', invoiceNumber: 'INV-1', dueDateIso: '2026-09-01', balanceDue: 4000 },
      ],
      7500,
    );
    expect(result.allocations).toEqual([
      { invoiceId: 'i1', invoiceNumber: 'INV-1', allocatedAmount: 4000, remainingBalance: 0 },
      { invoiceId: 'i2', invoiceNumber: 'INV-2', allocatedAmount: 3500, remainingBalance: 2500 },
    ]);
    expect(result.unallocatedAmount).toBe(0);
  });
});
