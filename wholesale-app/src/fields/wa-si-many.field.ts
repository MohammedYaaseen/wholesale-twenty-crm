import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_SALES_INVOICE,
  OBJ_WHATSAPP_LOG,
  REL_SI_WAS,
  REL_WA_SI,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_WA_SI,
  objectUniversalIdentifier: OBJ_WHATSAPP_LOG,
  type: FieldType.RELATION,
  name: 'salesInvoice',
  label: 'Sales Invoice',
  icon: 'IconFileInvoice',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_SALES_INVOICE,
  relationTargetFieldMetadataUniversalIdentifier: REL_SI_WAS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'salesInvoiceId',
  },
});
