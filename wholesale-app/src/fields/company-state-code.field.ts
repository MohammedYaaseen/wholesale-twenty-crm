import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import { F_CO_STATE_CODE } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: F_CO_STATE_CODE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.TEXT,
  name: 'stateCode',
  label: 'State Code',
  icon: 'IconMapPin',
});
