import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OBJ_PURCHASE_ORDER,
  REL_COMPANY_POS,
  REL_PO_SUPPLIER,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_PO_SUPPLIER,
  objectUniversalIdentifier: OBJ_PURCHASE_ORDER,
  type: FieldType.RELATION,
  name: 'supplier',
  label: 'Supplier',
  icon: 'IconBuilding',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: REL_COMPANY_POS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'supplierId',
  },
});
