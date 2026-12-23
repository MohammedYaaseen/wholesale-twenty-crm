import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_SALES_INVOICE_LINE,
  OBJ_STOCK_BATCH,
  REL_BATCH_SILS,
  REL_SIL_BATCH,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_SIL_BATCH,
  objectUniversalIdentifier: OBJ_SALES_INVOICE_LINE,
  type: FieldType.RELATION,
  name: 'batch',
  label: 'Stock Batch',
  icon: 'IconStack2',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_STOCK_BATCH,
  relationTargetFieldMetadataUniversalIdentifier: REL_BATCH_SILS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'batchId',
  },
});
