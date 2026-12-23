import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import { F_CO_CREDIT_DAYS } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: F_CO_CREDIT_DAYS,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.NUMBER,
  name: 'creditDays',
  label: 'Credit Days',
  icon: 'IconCalendarDue',
  defaultValue: 30,
});
