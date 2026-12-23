import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OBJ_CREDIT_NOTE,
  REL_CN_RETAILER,
  REL_COMPANY_CNS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_COMPANY_CNS,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'creditNotes',
  label: 'Credit Notes',
  icon: 'IconReceiptRefund',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_CREDIT_NOTE,
  relationTargetFieldMetadataUniversalIdentifier: REL_CN_RETAILER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
