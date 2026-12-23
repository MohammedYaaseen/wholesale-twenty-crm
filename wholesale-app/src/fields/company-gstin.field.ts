import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import { F_CO_GSTIN } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: F_CO_GSTIN,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.TEXT,
  name: 'gstin',
  label: 'GSTIN',
  icon: 'IconReceiptTax',
});
