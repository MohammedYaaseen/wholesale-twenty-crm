import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PRODUCT,
  OBJ_STOCK_BATCH,
  REL_PRODUCT_SBS,
  REL_SB_PRODUCT,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_SB_PRODUCT,
  objectUniversalIdentifier: OBJ_STOCK_BATCH,
  type: FieldType.RELATION,
  name: 'product',
  label: 'Product',
  icon: 'IconPackage',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_PRODUCT,
  relationTargetFieldMetadataUniversalIdentifier: REL_PRODUCT_SBS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'productId',
  },
});
