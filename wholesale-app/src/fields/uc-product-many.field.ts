import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PRODUCT,
  OBJ_UNIT_CONVERSION,
  REL_PRODUCT_UCS,
  REL_UC_PRODUCT,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_UC_PRODUCT,
  objectUniversalIdentifier: OBJ_UNIT_CONVERSION,
  type: FieldType.RELATION,
  name: 'product',
  label: 'Product',
  icon: 'IconPackage',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_PRODUCT,
  relationTargetFieldMetadataUniversalIdentifier: REL_PRODUCT_UCS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'productId',
  },
});
