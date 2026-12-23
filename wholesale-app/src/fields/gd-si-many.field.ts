import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_GENERATED_DOCUMENT,
  OBJ_SALES_INVOICE,
  REL_GD_SI,
  REL_SI_GDS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_GD_SI,
  objectUniversalIdentifier: OBJ_GENERATED_DOCUMENT,
  type: FieldType.RELATION,
  name: 'salesInvoice',
  label: 'Sales Invoice',
  icon: 'IconFileInvoice',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_SALES_INVOICE,
  relationTargetFieldMetadataUniversalIdentifier: REL_SI_GDS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'salesInvoiceId',
  },
});
