import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PURCHASE_ORDER,
  OBJ_PURCHASE_ORDER_LINE,
  REL_POL_PO,
  REL_PO_LINES,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_POL_PO,
  objectUniversalIdentifier: OBJ_PURCHASE_ORDER_LINE,
  type: FieldType.RELATION,
  name: 'purchaseOrder',
  label: 'Purchase Order',
  icon: 'IconShoppingCart',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_PURCHASE_ORDER,
  relationTargetFieldMetadataUniversalIdentifier: REL_PO_LINES,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'purchaseOrderId',
  },
});
