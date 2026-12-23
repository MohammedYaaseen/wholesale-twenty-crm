import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PRICE_LIST_RULE,
  OBJ_PRODUCT,
  REL_PLR_PRODUCT,
  REL_PRODUCT_PLRS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_PRODUCT_PLRS,
  objectUniversalIdentifier: OBJ_PRODUCT,
  type: FieldType.RELATION,
  name: 'priceListRules',
  label: 'Price Rules',
  icon: 'IconTags',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_PRICE_LIST_RULE,
  relationTargetFieldMetadataUniversalIdentifier: REL_PLR_PRODUCT,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
