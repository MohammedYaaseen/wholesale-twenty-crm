import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import { F_CO_CREDIT_LIMIT } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: F_CO_CREDIT_LIMIT,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.NUMBER,
  name: 'creditLimit',
  label: 'Credit Limit (INR)',
  icon: 'IconCreditCard',
  defaultValue: 0,
});
