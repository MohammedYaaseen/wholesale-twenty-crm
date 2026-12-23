import { describe, expect, it } from 'vitest';

import {
  convertToBaseQty,
  meetsMinimumOrderQty,
  resolveWholesalePrice,
} from 'src/domain/pricing-engine';

const CONVERSIONS = [
  { unitCode: 'BOX', multiplierToBase: 12 },
  { unitCode: 'CTN', multiplierToBase: 120 },
];

const RULES = [
  { id: 'qty-50', minQty: 50, unitRate: 90, priority: 10, isActive: true },
  { id: 'gold-100', tierCode: 'GOLD', minQty: 100, unitRate: 82, discountPercent: 2, priority: 10, isActive: true },
  { id: 'buyer-special', buyerId: 'ret-1', minQty: 10, unitRate: 78, priority: 5, isActive: true },
  { id: 'inactive', tierCode: 'GOLD', minQty: 1, unitRate: 10, priority: 99, isActive: false },
];

describe('pricing-engine', () => {
  it('converts pack units to base units and checks MOQ', () => {
    expect(convertToBaseQty(5, 'PCS', 'PCS', CONVERSIONS)).toBe(5);
    expect(convertToBaseQty(3, 'BOX', 'PCS', CONVERSIONS)).toBe(36);
    expect(convertToBaseQty(1, 'CTN', 'PCS', CONVERSIONS)).toBe(120);
    expect(() => convertToBaseQty(1, 'PALLET', 'PCS', CONVERSIONS)).toThrow(/Unknown unit/);
    expect(meetsMinimumOrderQty(36, 24)).toBe(true);
    expect(meetsMinimumOrderQty(12, 24)).toBe(false);
  });

  it('applies resolution priority: buyer special > tier slab > qty slab > tier default > base', () => {
    const buyer = resolveWholesalePrice({
      qty: 1,
      unitCode: 'BOX',
      baseUnitCode: 'PCS',
      defaultBaseWholesaleRate: 100,
      conversions: CONVERSIONS,
      rules: RULES,
      buyerId: 'ret-1',
      retailerTierCode: 'GOLD',
    });
    expect(buyer.source).toBe('BUYER_SPECIAL');
    expect(buyer.baseQty).toBe(12);
    expect(buyer.unitRate).toBe(936);

    const tier = resolveWholesalePrice({
      qty: 1,
      unitCode: 'CTN',
      baseUnitCode: 'PCS',
      defaultBaseWholesaleRate: 100,
      conversions: CONVERSIONS,
      rules: RULES,
      retailerTierCode: 'GOLD',
    });
    expect(tier.source).toBe('TIER_SLAB');
    expect(tier.unitRate).toBe(9840);
    expect(tier.discountPercent).toBe(2);

    const qtySlab = resolveWholesalePrice({
      qty: 5,
      unitCode: 'BOX',
      baseUnitCode: 'PCS',
      defaultBaseWholesaleRate: 100,
      conversions: CONVERSIONS,
      rules: RULES,
    });
    expect(qtySlab.source).toBe('QTY_SLAB');
    expect(qtySlab.unitRate).toBe(1080);

    const fallback = resolveWholesalePrice({
      qty: 2,
      unitCode: 'PCS',
      baseUnitCode: 'PCS',
      defaultBaseWholesaleRate: 100,
      conversions: CONVERSIONS,
      rules: RULES,
      tierDefaultDiscountPercent: 5,
    });
    expect(fallback.source).toBe('TIER_DEFAULT');
    expect(fallback.discountPercent).toBe(5);
  });
});
