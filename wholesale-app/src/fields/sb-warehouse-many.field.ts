import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_STOCK_BATCH,
  OBJ_WAREHOUSE,
  REL_SB_WAREHOUSE,
  REL_WAREHOUSE_SBS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_SB_WAREHOUSE,
  objectUniversalIdentifier: OBJ_STOCK_BATCH,
  type: FieldType.RELATION,
  name: 'warehouse',
  label: 'Warehouse',
  icon: 'IconBuildingWarehouse',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_WAREHOUSE,
  relationTargetFieldMetadataUniversalIdentifier: REL_WAREHOUSE_SBS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'warehouseId',
  },
});
