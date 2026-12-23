import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PRICE_LIST_RULE,
  OBJ_PRODUCT,
  REL_PLR_PRODUCT,
  REL_PRODUCT_PLRS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_PLR_PRODUCT,
  objectUniversalIdentifier: OBJ_PRICE_LIST_RULE,
  type: FieldType.RELATION,
  name: 'product',
  label: 'Product',
  icon: 'IconPackage',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_PRODUCT,
  relationTargetFieldMetadataUniversalIdentifier: REL_PRODUCT_PLRS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'productId',
  },
});
