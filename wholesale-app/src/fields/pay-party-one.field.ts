import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OBJ_PAYMENT_RECEIPT,
  REL_COMPANY_PAYS,
  REL_PAY_PARTY,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_COMPANY_PAYS,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'paymentReceipts',
  label: 'Payments',
  icon: 'IconCash',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_PAYMENT_RECEIPT,
  relationTargetFieldMetadataUniversalIdentifier: REL_PAY_PARTY,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
