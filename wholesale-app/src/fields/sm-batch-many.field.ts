import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_STOCK_BATCH,
  OBJ_STOCK_MOVEMENT,
  REL_BATCH_SMS,
  REL_SM_BATCH,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_SM_BATCH,
  objectUniversalIdentifier: OBJ_STOCK_MOVEMENT,
  type: FieldType.RELATION,
  name: 'batch',
  label: 'Stock Batch',
  icon: 'IconStack2',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_STOCK_BATCH,
  relationTargetFieldMetadataUniversalIdentifier: REL_BATCH_SMS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'batchId',
  },
});
