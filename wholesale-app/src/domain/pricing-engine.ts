import { roundCurrency } from 'src/domain/gst-engine';

export type UnitConversionRule = {
  unitCode: string;
  multiplierToBase: number;
};

export type PricingRule = {
  id: string;
  tierCode?: string;
  buyerId?: string;
  minQty: number;
  maxQty?: number;
  unitRate?: number;
  discountPercent?: number;
  priority: number;
  isActive: boolean;
};

export type ResolvedPrice = {
  baseQty: number;
  unitRate: number;
  discountPercent: number;
  matchedRuleId?: string;
  source: 'BUYER_SPECIAL' | 'TIER_SLAB' | 'QTY_SLAB' | 'TIER_DEFAULT' | 'BASE_WHOLESALE';
};

export const convertToBaseQty = (
  qty: number,
  unitCode: string,
  baseUnitCode: string,
  conversions: UnitConversionRule[],
): number => {
  if (qty < 0) {
    throw new Error('Quantity cannot be negative');
  }
  const normalizedUnit = unitCode.trim().toUpperCase();
  const normalizedBase = baseUnitCode.trim().toUpperCase();

  if (normalizedUnit === normalizedBase) {
    return qty;
  }

  const conversion = conversions.find(
    (entry) => entry.unitCode.trim().toUpperCase() === normalizedUnit,
  );
  if (!conversion || conversion.multiplierToBase <= 0) {
    throw new Error(`Unknown unit conversion for unit: ${unitCode}`);
  }
  return qty * conversion.multiplierToBase;
};

export const meetsMinimumOrderQty = (
  baseQty: number,
  minimumOrderQty: number,
): boolean => baseQty >= minimumOrderQty;

const matchesQtySlab = (baseQty: number, rule: PricingRule): boolean => {
  if (baseQty < rule.minQty) {
    return false;
  }
  if (rule.maxQty !== undefined && baseQty > rule.maxQty) {
    return false;
  }
  return true;
};

const pickBestRule = (rules: PricingRule[]): PricingRule | undefined =>
  [...rules].sort((left, right) => {
    if (right.priority !== left.priority) {
      return right.priority - left.priority;
    }
    return right.minQty - left.minQty;
  })[0];

export const resolveWholesalePrice = (params: {
  qty: number;
  unitCode: string;
  baseUnitCode: string;
  defaultBaseWholesaleRate: number;
  minimumOrderQty?: number;
  conversions?: UnitConversionRule[];
  rules?: PricingRule[];
  buyerId?: string;
  retailerTierCode?: string;
  tierDefaultDiscountPercent?: number;
}): ResolvedPrice => {
  const conversions = params.conversions ?? [];
  const baseQty = convertToBaseQty(
    params.qty,
    params.unitCode,
    params.baseUnitCode,
    conversions,
  );
  const multiplier = params.qty > 0 ? baseQty / params.qty : 1;
  const activeRules = (params.rules ?? []).filter(
    (rule) => rule.isActive && matchesQtySlab(baseQty, rule),
  );

  // Resolution priority: buyer special > tier slab > general qty slab > tier default > base rate.
  if (params.buyerId) {
    const buyerRule = pickBestRule(
      activeRules.filter((rule) => rule.buyerId === params.buyerId),
    );
    if (buyerRule) {
      return {
        baseQty,
        unitRate: roundCurrency(
          buyerRule.unitRate !== undefined && buyerRule.unitRate > 0
            ? buyerRule.unitRate * multiplier
            : params.defaultBaseWholesaleRate * multiplier,
        ),
        discountPercent: buyerRule.discountPercent ?? 0,
        matchedRuleId: buyerRule.id,
        source: 'BUYER_SPECIAL',
      };
    }
  }

  if (params.retailerTierCode) {
    const normalizedTier = params.retailerTierCode.trim().toUpperCase();
    const tierRule = pickBestRule(
      activeRules.filter(
        (rule) =>
          !rule.buyerId &&
          rule.tierCode !== undefined &&
          rule.tierCode.trim().toUpperCase() === normalizedTier,
      ),
    );
    if (tierRule) {
      return {
        baseQty,
        unitRate: roundCurrency(
          tierRule.unitRate !== undefined && tierRule.unitRate > 0
            ? tierRule.unitRate * multiplier
            : params.defaultBaseWholesaleRate * multiplier,
        ),
        discountPercent: tierRule.discountPercent ?? 0,
        matchedRuleId: tierRule.id,
        source: 'TIER_SLAB',
      };
    }
  }

  const generalRule = pickBestRule(
    activeRules.filter((rule) => !rule.buyerId && !rule.tierCode),
  );
  if (generalRule) {
    return {
      baseQty,
      unitRate: roundCurrency(
        generalRule.unitRate !== undefined && generalRule.unitRate > 0
          ? generalRule.unitRate * multiplier
          : params.defaultBaseWholesaleRate * multiplier,
      ),
      discountPercent: generalRule.discountPercent ?? 0,
      matchedRuleId: generalRule.id,
      source: 'QTY_SLAB',
    };
  }

  if (params.tierDefaultDiscountPercent && params.tierDefaultDiscountPercent > 0) {
    return {
      baseQty,
      unitRate: roundCurrency(params.defaultBaseWholesaleRate * multiplier),
      discountPercent: params.tierDefaultDiscountPercent,
      source: 'TIER_DEFAULT',
    };
  }

  return {
    baseQty,
    unitRate: roundCurrency(params.defaultBaseWholesaleRate * multiplier),
    discountPercent: 0,
    source: 'BASE_WHOLESALE',
  };
};
