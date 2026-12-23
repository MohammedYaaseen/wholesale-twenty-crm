import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import { F_CO_CURRENT_BALANCE } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: F_CO_CURRENT_BALANCE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.NUMBER,
  name: 'currentBalance',
  label: 'Current Balance (INR)',
  icon: 'IconScale',
  defaultValue: 0,
});
