import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_GOODS_RECEIPT,
  OBJ_PURCHASE_ORDER,
  REL_GRN_PO,
  REL_PO_GRNS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_GRN_PO,
  objectUniversalIdentifier: OBJ_GOODS_RECEIPT,
  type: FieldType.RELATION,
  name: 'purchaseOrder',
  label: 'Purchase Order',
  icon: 'IconShoppingCart',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_PURCHASE_ORDER,
  relationTargetFieldMetadataUniversalIdentifier: REL_PO_GRNS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'purchaseOrderId',
  },
});
