import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PRODUCT,
  OBJ_SALES_INVOICE_LINE,
  REL_PRODUCT_SILS,
  REL_SIL_PRODUCT,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_SIL_PRODUCT,
  objectUniversalIdentifier: OBJ_SALES_INVOICE_LINE,
  type: FieldType.RELATION,
  name: 'product',
  label: 'Product',
  icon: 'IconPackage',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_PRODUCT,
  relationTargetFieldMetadataUniversalIdentifier: REL_PRODUCT_SILS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'productId',
  },
});
