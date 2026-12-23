import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_SALES_INVOICE_LINE,
  OBJ_STOCK_BATCH,
  REL_BATCH_SILS,
  REL_SIL_BATCH,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_BATCH_SILS,
  objectUniversalIdentifier: OBJ_STOCK_BATCH,
  type: FieldType.RELATION,
  name: 'salesInvoiceLines',
  label: 'Invoice Lines',
  icon: 'IconListDetails',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_SALES_INVOICE_LINE,
  relationTargetFieldMetadataUniversalIdentifier: REL_SIL_BATCH,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
