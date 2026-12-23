import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  F_PT_CODE,
  F_PT_DESCRIPTION,
  F_PT_DISCOUNT,
  F_PT_NAME,
  OBJ_PRICE_TIER,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: OBJ_PRICE_TIER,
  nameSingular: 'priceTier',
  namePlural: 'priceTiers',
  labelSingular: 'Price Tier',
  labelPlural: 'Price Tiers',
  description: 'Retailer pricing tier (e.g., Super Stockist, Gold, Silver, Walk-in).',
  icon: 'IconLayersSubtract',
  labelIdentifierFieldMetadataUniversalIdentifier: F_PT_NAME,
  fields: [
    { universalIdentifier: F_PT_NAME, type: FieldType.TEXT, name: 'name', label: 'Tier Name', icon: 'IconAbc' },
    { universalIdentifier: F_PT_CODE, type: FieldType.TEXT, name: 'code', label: 'Tier Code', icon: 'IconTag', isUnique: true },
    { universalIdentifier: F_PT_DISCOUNT, type: FieldType.NUMBER, name: 'defaultDiscountPercent', label: 'Default Discount %', icon: 'IconPercentage', defaultValue: 0 },
    { universalIdentifier: F_PT_DESCRIPTION, type: FieldType.TEXT, name: 'description', label: 'Description', icon: 'IconNotes' },
  ],
});
