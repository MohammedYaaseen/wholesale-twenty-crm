import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_CREDIT_NOTE,
  OBJ_SALES_INVOICE,
  REL_CN_SI,
  REL_SI_CNS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_SI_CNS,
  objectUniversalIdentifier: OBJ_SALES_INVOICE,
  type: FieldType.RELATION,
  name: 'creditNotes',
  label: 'Credit Notes',
  icon: 'IconReceiptRefund',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_CREDIT_NOTE,
  relationTargetFieldMetadataUniversalIdentifier: REL_CN_SI,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
