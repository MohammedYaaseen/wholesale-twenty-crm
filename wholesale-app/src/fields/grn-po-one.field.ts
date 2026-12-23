import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_GOODS_RECEIPT,
  OBJ_PURCHASE_ORDER,
  REL_GRN_PO,
  REL_PO_GRNS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_PO_GRNS,
  objectUniversalIdentifier: OBJ_PURCHASE_ORDER,
  type: FieldType.RELATION,
  name: 'goodsReceipts',
  label: 'Goods Receipts',
  icon: 'IconTruckDelivery',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_GOODS_RECEIPT,
  relationTargetFieldMetadataUniversalIdentifier: REL_GRN_PO,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
