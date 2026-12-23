import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  F_UC_BARCODE,
  F_UC_MULTIPLIER,
  F_UC_NAME,
  F_UC_UNIT_CODE,
  OBJ_UNIT_CONVERSION,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: OBJ_UNIT_CONVERSION,
  nameSingular: 'unitConversion',
  namePlural: 'unitConversions',
  labelSingular: 'Unit Conversion',
  labelPlural: 'Unit Conversions',
  description: 'Pack-to-base conversions (e.g., BOX = 12 PCS, CTN = 120 PCS) with optional pack barcode.',
  icon: 'IconBoxMultiple',
  labelIdentifierFieldMetadataUniversalIdentifier: F_UC_NAME,
  fields: [
    { universalIdentifier: F_UC_NAME, type: FieldType.TEXT, name: 'name', label: 'Label', icon: 'IconAbc' },
    { universalIdentifier: F_UC_UNIT_CODE, type: FieldType.TEXT, name: 'unitCode', label: 'Unit Code', icon: 'IconBox' },
    { universalIdentifier: F_UC_MULTIPLIER, type: FieldType.NUMBER, name: 'multiplierToBase', label: 'Multiplier to Base', icon: 'IconX', defaultValue: 1 },
    { universalIdentifier: F_UC_BARCODE, type: FieldType.TEXT, name: 'barcode', label: 'Pack Barcode', icon: 'IconBarcode' },
  ],
});
