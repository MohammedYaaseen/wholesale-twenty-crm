import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_CREDIT_NOTE,
  OBJ_SALES_INVOICE,
  REL_CN_SI,
  REL_SI_CNS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_CN_SI,
  objectUniversalIdentifier: OBJ_CREDIT_NOTE,
  type: FieldType.RELATION,
  name: 'salesInvoice',
  label: 'Original Invoice',
  icon: 'IconFileInvoice',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_SALES_INVOICE,
  relationTargetFieldMetadataUniversalIdentifier: REL_SI_CNS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'salesInvoiceId',
  },
});
