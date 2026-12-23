import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  F_PLR_DISCOUNT,
  F_PLR_IS_ACTIVE,
  F_PLR_MAX_QTY,
  F_PLR_MIN_QTY,
  F_PLR_NAME,
  F_PLR_PRIORITY,
  F_PLR_UNIT_RATE,
  OBJ_PRICE_LIST_RULE,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: OBJ_PRICE_LIST_RULE,
  nameSingular: 'priceListRule',
  namePlural: 'priceListRules',
  labelSingular: 'Price Rule',
  labelPlural: 'Price Rules',
  description: 'Quantity-slab and tier-based wholesale pricing rule.',
  icon: 'IconTags',
  labelIdentifierFieldMetadataUniversalIdentifier: F_PLR_NAME,
  fields: [
    { universalIdentifier: F_PLR_NAME, type: FieldType.TEXT, name: 'name', label: 'Rule Name', icon: 'IconAbc' },
    { universalIdentifier: F_PLR_MIN_QTY, type: FieldType.NUMBER, name: 'minQty', label: 'Min Qty', icon: 'IconArrowUpRight', defaultValue: 1 },
    { universalIdentifier: F_PLR_MAX_QTY, type: FieldType.NUMBER, name: 'maxQty', label: 'Max Qty', icon: 'IconArrowDownRight' },
    { universalIdentifier: F_PLR_UNIT_RATE, type: FieldType.NUMBER, name: 'unitRate', label: 'Unit Rate (INR)', icon: 'IconCurrencyRupee', defaultValue: 0 },
    { universalIdentifier: F_PLR_DISCOUNT, type: FieldType.NUMBER, name: 'discountPercent', label: 'Discount %', icon: 'IconPercentage', defaultValue: 0 },
    { universalIdentifier: F_PLR_PRIORITY, type: FieldType.NUMBER, name: 'priority', label: 'Priority', icon: 'IconSortDescending', defaultValue: 10 },
    { universalIdentifier: F_PLR_IS_ACTIVE, type: FieldType.BOOLEAN, name: 'isActive', label: 'Active', icon: 'IconCheck', defaultValue: true },
  ],
});
