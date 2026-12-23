import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PRODUCT,
  OBJ_STOCK_BATCH,
  REL_PRODUCT_SBS,
  REL_SB_PRODUCT,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_PRODUCT_SBS,
  objectUniversalIdentifier: OBJ_PRODUCT,
  type: FieldType.RELATION,
  name: 'stockBatches',
  label: 'Stock Batches',
  icon: 'IconStack2',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_STOCK_BATCH,
  relationTargetFieldMetadataUniversalIdentifier: REL_SB_PRODUCT,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
