import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OBJ_PURCHASE_ORDER,
  REL_COMPANY_POS,
  REL_PO_SUPPLIER,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_COMPANY_POS,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'purchaseOrders',
  label: 'Purchase Orders',
  icon: 'IconShoppingCart',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_PURCHASE_ORDER,
  relationTargetFieldMetadataUniversalIdentifier: REL_PO_SUPPLIER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
