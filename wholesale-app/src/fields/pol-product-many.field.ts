import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PRODUCT,
  OBJ_PURCHASE_ORDER_LINE,
  REL_POL_PRODUCT,
  REL_PRODUCT_POLS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_POL_PRODUCT,
  objectUniversalIdentifier: OBJ_PURCHASE_ORDER_LINE,
  type: FieldType.RELATION,
  name: 'product',
  label: 'Product',
  icon: 'IconPackage',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_PRODUCT,
  relationTargetFieldMetadataUniversalIdentifier: REL_PRODUCT_POLS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'productId',
  },
});
