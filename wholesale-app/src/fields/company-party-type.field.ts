import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  F_CO_PARTY_TYPE,
  OPT_56,
  OPT_57,
  OPT_58,
  PARTY_TYPE_BOTH,
  PARTY_TYPE_RETAILER,
  PARTY_TYPE_SUPPLIER,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: F_CO_PARTY_TYPE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.SELECT,
  name: 'partyType',
  label: 'Party Type',
  icon: 'IconBuildingStore',
  defaultValue: `'${PARTY_TYPE_RETAILER}'`,
  options: [
    { id: OPT_56, value: PARTY_TYPE_RETAILER, label: 'Retailer', color: 'blue', position: 0 },
    { id: OPT_57, value: PARTY_TYPE_SUPPLIER, label: 'Supplier', color: 'purple', position: 1 },
    { id: OPT_58, value: PARTY_TYPE_BOTH, label: 'Both', color: 'green', position: 2 },
  ],
});
