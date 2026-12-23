import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_SALES_INVOICE,
  OBJ_WHATSAPP_LOG,
  REL_SI_WAS,
  REL_WA_SI,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_SI_WAS,
  objectUniversalIdentifier: OBJ_SALES_INVOICE,
  type: FieldType.RELATION,
  name: 'whatsappLogs',
  label: 'WhatsApp Logs',
  icon: 'IconBrandWhatsapp',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_WHATSAPP_LOG,
  relationTargetFieldMetadataUniversalIdentifier: REL_WA_SI,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
