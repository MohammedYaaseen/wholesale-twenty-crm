import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_STOCK_BATCH,
  OBJ_WAREHOUSE,
  REL_SB_WAREHOUSE,
  REL_WAREHOUSE_SBS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_WAREHOUSE_SBS,
  objectUniversalIdentifier: OBJ_WAREHOUSE,
  type: FieldType.RELATION,
  name: 'stockBatches',
  label: 'Stock Batches',
  icon: 'IconStack2',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_STOCK_BATCH,
  relationTargetFieldMetadataUniversalIdentifier: REL_SB_WAREHOUSE,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
