import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OBJ_LEDGER_ENTRY,
  REL_COMPANY_LES,
  REL_LE_PARTY,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_COMPANY_LES,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'ledgerEntries',
  label: 'Credit Ledger',
  icon: 'IconBook',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_LEDGER_ENTRY,
  relationTargetFieldMetadataUniversalIdentifier: REL_LE_PARTY,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
