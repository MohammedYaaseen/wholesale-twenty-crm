import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  F_WH_ADDRESS,
  F_WH_CODE,
  F_WH_IS_DEFAULT,
  F_WH_NAME,
  OBJ_WAREHOUSE,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: OBJ_WAREHOUSE,
  nameSingular: 'warehouse',
  namePlural: 'warehouses',
  labelSingular: 'Warehouse',
  labelPlural: 'Warehouses',
  description: 'Godown or store location holding stock batches.',
  icon: 'IconBuildingWarehouse',
  labelIdentifierFieldMetadataUniversalIdentifier: F_WH_NAME,
  fields: [
    { universalIdentifier: F_WH_NAME, type: FieldType.TEXT, name: 'name', label: 'Warehouse Name', icon: 'IconAbc' },
    { universalIdentifier: F_WH_CODE, type: FieldType.TEXT, name: 'code', label: 'Code', icon: 'IconTag', isUnique: true },
    { universalIdentifier: F_WH_ADDRESS, type: FieldType.TEXT, name: 'address', label: 'Address', icon: 'IconMapPin' },
    { universalIdentifier: F_WH_IS_DEFAULT, type: FieldType.BOOLEAN, name: 'isDefault', label: 'Default', icon: 'IconCheck', defaultValue: false },
  ],
});
