import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PRICE_LIST_RULE,
  OBJ_PRICE_TIER,
  REL_PLR_TIER,
  REL_TIER_PLRS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_PLR_TIER,
  objectUniversalIdentifier: OBJ_PRICE_LIST_RULE,
  type: FieldType.RELATION,
  name: 'priceTier',
  label: 'Price Tier',
  icon: 'IconLayersSubtract',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_PRICE_TIER,
  relationTargetFieldMetadataUniversalIdentifier: REL_TIER_PLRS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'priceTierId',
  },
});
