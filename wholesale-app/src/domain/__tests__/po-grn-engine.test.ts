import { describe, expect, it } from 'vitest';

import {
  computePurchaseOrderStatus,
  planGoodsReceipt,
} from 'src/domain/po-grn-engine';

describe('po-grn-engine', () => {
  it('computes PO status transitions accurately', () => {
    expect(computePurchaseOrderStatus([{ orderedQty: 10, receivedQty: 0 }], 'ISSUED')).toBe('ISSUED');
    expect(computePurchaseOrderStatus([{ orderedQty: 10, receivedQty: 4 }], 'ISSUED')).toBe('PARTIAL');
    expect(computePurchaseOrderStatus([{ orderedQty: 10, receivedQty: 10 }], 'PARTIAL')).toBe('RECEIVED');
    expect(computePurchaseOrderStatus([{ orderedQty: 10, receivedQty: 10 }], 'CANCELLED')).toBe('CANCELLED');
  });

  it('plans partial/full GRN with pro-rata freight landing cost and guards over-receiving', () => {
    const poLines = [
      { id: 'l1', productId: 'p1', orderedQty: 10, receivedQty: 0, unitRate: 1200, multiplierToBase: 12 },
      { id: 'l2', productId: 'p2', orderedQty: 5, receivedQty: 0, unitRate: 800, multiplierToBase: 1 },
    ];

    const plan = planGoodsReceipt({
      poLines,
      currentPoStatus: 'ISSUED',
      freightAndHandlingCost: 400,
      items: [
        { poLineId: 'l1', batchNumber: 'B-101', receivedQty: 5, expiryDateIso: '2027-06-30', rackLocation: 'R-A1' },
        { poLineId: 'l2', batchNumber: 'B-202', receivedQty: 5 },
      ],
    });

    expect(plan.nextPoStatus).toBe('PARTIAL');
    expect(plan.totalGoodsValue).toBe(10000);
    expect(plan.totalBillAmount).toBe(10400);
    expect(plan.totalBaseUnitsReceived).toBe(65);
    // l1 value 6000 (60%) => freight 240 across 60 base units = +4/unit => 100 + 4 = 104
    expect(plan.batchesToUpsert[0].purchaseRatePerBase).toBe(100);
    expect(plan.batchesToUpsert[0].landingCostPerBase).toBe(104);
    // l2 value 4000 (40%) => freight 160 across 5 base units = +32/unit => 800 + 32 = 832
    expect(plan.batchesToUpsert[1].landingCostPerBase).toBe(832);

    expect(() =>
      planGoodsReceipt({
        poLines,
        currentPoStatus: 'PARTIAL',
        items: [{ poLineId: 'l1', batchNumber: 'B-OVER', receivedQty: 11 }],
      }),
    ).toThrow(/Over-receiving/);
  });
});
