import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PRODUCT,
  OBJ_UNIT_CONVERSION,
  REL_PRODUCT_UCS,
  REL_UC_PRODUCT,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_PRODUCT_UCS,
  objectUniversalIdentifier: OBJ_PRODUCT,
  type: FieldType.RELATION,
  name: 'unitConversions',
  label: 'Unit Conversions',
  icon: 'IconBoxMultiple',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_UNIT_CONVERSION,
  relationTargetFieldMetadataUniversalIdentifier: REL_UC_PRODUCT,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
