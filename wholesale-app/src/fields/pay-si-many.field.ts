import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PAYMENT_RECEIPT,
  OBJ_SALES_INVOICE,
  REL_PAY_SI,
  REL_SI_PAYS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_PAY_SI,
  objectUniversalIdentifier: OBJ_PAYMENT_RECEIPT,
  type: FieldType.RELATION,
  name: 'salesInvoice',
  label: 'Sales Invoice',
  icon: 'IconFileInvoice',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_SALES_INVOICE,
  relationTargetFieldMetadataUniversalIdentifier: REL_SI_PAYS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'salesInvoiceId',
  },
});
