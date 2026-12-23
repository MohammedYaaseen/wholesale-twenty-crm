import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import { F_CO_PRICE_TIER_CODE } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: F_CO_PRICE_TIER_CODE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.TEXT,
  name: 'priceTierCode',
  label: 'Price Tier Code',
  icon: 'IconTags',
});
