import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OBJ_PAYMENT_RECEIPT,
  REL_COMPANY_PAYS,
  REL_PAY_PARTY,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_PAY_PARTY,
  objectUniversalIdentifier: OBJ_PAYMENT_RECEIPT,
  type: FieldType.RELATION,
  name: 'party',
  label: 'Retailer / Supplier',
  icon: 'IconBuilding',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: REL_COMPANY_PAYS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'partyId',
  },
});
