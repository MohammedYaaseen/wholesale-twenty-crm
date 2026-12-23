import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PAYMENT_RECEIPT,
  OBJ_SALES_INVOICE,
  REL_PAY_SI,
  REL_SI_PAYS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_SI_PAYS,
  objectUniversalIdentifier: OBJ_SALES_INVOICE,
  type: FieldType.RELATION,
  name: 'paymentReceipts',
  label: 'Payments',
  icon: 'IconCash',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_PAYMENT_RECEIPT,
  relationTargetFieldMetadataUniversalIdentifier: REL_PAY_SI,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
