import { describe, expect, it } from 'vitest';

import { computeInventoryAlerts } from 'src/domain/inventory-alerts';

describe('inventory-alerts', () => {
  it('flags expired batches, near-expiry batches, and low unexpired stock', () => {
    const alerts = computeInventoryAlerts({
      asOfDateIso: '2026-12-23',
      nearExpiryThresholdDays: 30,
      products: [
        { id: 'p1', name: 'Soap Bar', sku: 'SKU-1', reorderLevel: 20 },
        { id: 'p2', name: 'Cooking Oil', sku: 'SKU-2', reorderLevel: 5 },
      ],
      batches: [
        { id: 'b1', productId: 'p1', batchNumber: 'OLD', qtyAvailable: 50, receivedAtIso: '2025-01-01', expiryDateIso: '2026-12-01' },
        { id: 'b2', productId: 'p1', batchNumber: 'SOON', qtyAvailable: 8, receivedAtIso: '2026-06-01', expiryDateIso: '2027-01-05' },
        { id: 'b3', productId: 'p2', batchNumber: 'OK', qtyAvailable: 40, receivedAtIso: '2026-09-01', expiryDateIso: '2028-01-01' },
      ],
    });

    expect(alerts.expiry.map((row) => [row.batchNumber, row.kind])).toEqual([
      ['OLD', 'EXPIRED'],
      ['SOON', 'NEAR_EXPIRY'],
    ]);
    expect(alerts.lowStock).toEqual([
      {
        productId: 'p1',
        productName: 'Soap Bar',
        sku: 'SKU-1',
        availableUnexpiredQty: 8,
        reorderLevel: 20,
        shortfall: 12,
      },
    ]);
  });
});
