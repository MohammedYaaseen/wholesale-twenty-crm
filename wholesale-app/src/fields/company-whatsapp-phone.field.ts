import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import { F_CO_WHATSAPP_PHONE } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: F_CO_WHATSAPP_PHONE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.TEXT,
  name: 'whatsappPhone',
  label: 'WhatsApp Phone',
  icon: 'IconBrandWhatsapp',
});
