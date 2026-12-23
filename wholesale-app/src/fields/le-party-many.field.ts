import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OBJ_LEDGER_ENTRY,
  REL_COMPANY_LES,
  REL_LE_PARTY,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_LE_PARTY,
  objectUniversalIdentifier: OBJ_LEDGER_ENTRY,
  type: FieldType.RELATION,
  name: 'party',
  label: 'Retailer / Supplier',
  icon: 'IconBuilding',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: REL_COMPANY_LES,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'partyId',
  },
});
