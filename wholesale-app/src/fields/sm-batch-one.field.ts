import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_STOCK_BATCH,
  OBJ_STOCK_MOVEMENT,
  REL_BATCH_SMS,
  REL_SM_BATCH,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_BATCH_SMS,
  objectUniversalIdentifier: OBJ_STOCK_BATCH,
  type: FieldType.RELATION,
  name: 'movements',
  label: 'Movements',
  icon: 'IconArrowsTransferDown',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_STOCK_MOVEMENT,
  relationTargetFieldMetadataUniversalIdentifier: REL_SM_BATCH,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
