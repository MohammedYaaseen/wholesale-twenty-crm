import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_SALES_INVOICE,
  OBJ_SALES_INVOICE_LINE,
  REL_SIL_SI,
  REL_SI_LINES,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_SIL_SI,
  objectUniversalIdentifier: OBJ_SALES_INVOICE_LINE,
  type: FieldType.RELATION,
  name: 'salesInvoice',
  label: 'Sales Invoice',
  icon: 'IconFileInvoice',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_SALES_INVOICE,
  relationTargetFieldMetadataUniversalIdentifier: REL_SI_LINES,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'salesInvoiceId',
  },
});
