import { describe, expect, it } from 'vitest';

import {
  allocateStockBatches,
  isBatchExpired,
  isBatchNearExpiry,
} from 'src/domain/batch-allocator';

const BATCHES = [
  { id: 'b-expired', batchNumber: 'B-OLD', qtyAvailable: 50, receivedAtIso: '2025-01-01', expiryDateIso: '2026-11-30' },
  { id: 'b-soon', batchNumber: 'B-SOON', qtyAvailable: 10, receivedAtIso: '2026-06-01', expiryDateIso: '2027-01-10' },
  { id: 'b-later', batchNumber: 'B-LATER', qtyAvailable: 25, receivedAtIso: '2026-03-01', expiryDateIso: '2027-08-01' },
];

describe('batch-allocator', () => {
  it('allocates FEFO skipping expired batches', () => {
    expect(isBatchExpired(BATCHES[0], '2026-12-23')).toBe(true);
    expect(isBatchNearExpiry(BATCHES[1], '2026-12-23', 30)).toBe(true);

    const result = allocateStockBatches({
      batches: BATCHES,
      requestedQty: 15,
      strategy: 'FEFO',
      asOfDateIso: '2026-12-23',
    });
    expect(result.shortfallQty).toBe(0);
    expect(result.allocations).toEqual([
      { batchId: 'b-soon', batchNumber: 'B-SOON', qtyAllocated: 10 },
      { batchId: 'b-later', batchNumber: 'B-LATER', qtyAllocated: 5 },
    ]);
  });

  it('allocates FIFO by received date when configured', () => {
    const result = allocateStockBatches({
      batches: BATCHES,
      requestedQty: 20,
      strategy: 'FIFO',
      asOfDateIso: '2026-12-23',
    });
    expect(result.allocations).toEqual([
      { batchId: 'b-later', batchNumber: 'B-LATER', qtyAllocated: 20 },
    ]);
  });

  it('honors manual preferred batch override and guards insufficient stock', () => {
    const preferred = allocateStockBatches({
      batches: BATCHES,
      requestedQty: 12,
      strategy: 'FEFO',
      asOfDateIso: '2026-12-23',
      preferredBatchId: 'b-later',
    });
    expect(preferred.allocations[0].batchId).toBe('b-later');

    expect(() =>
      allocateStockBatches({
        batches: BATCHES,
        requestedQty: 100,
        asOfDateIso: '2026-12-23',
      }),
    ).toThrow(/Insufficient unexpired stock/);

    const allowed = allocateStockBatches({
      batches: BATCHES,
      requestedQty: 40,
      asOfDateIso: '2026-12-23',
      allowNegativeStock: true,
    });
    expect(allowed.shortfallQty).toBe(5);
  });
});
