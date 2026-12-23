import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PRICE_LIST_RULE,
  OBJ_PRICE_TIER,
  REL_PLR_TIER,
  REL_TIER_PLRS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_TIER_PLRS,
  objectUniversalIdentifier: OBJ_PRICE_TIER,
  type: FieldType.RELATION,
  name: 'priceListRules',
  label: 'Price Rules',
  icon: 'IconTags',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_PRICE_LIST_RULE,
  relationTargetFieldMetadataUniversalIdentifier: REL_PLR_TIER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
