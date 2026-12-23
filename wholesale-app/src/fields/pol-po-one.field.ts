import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PURCHASE_ORDER,
  OBJ_PURCHASE_ORDER_LINE,
  REL_POL_PO,
  REL_PO_LINES,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_PO_LINES,
  objectUniversalIdentifier: OBJ_PURCHASE_ORDER,
  type: FieldType.RELATION,
  name: 'lines',
  label: 'PO Lines',
  icon: 'IconList',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_PURCHASE_ORDER_LINE,
  relationTargetFieldMetadataUniversalIdentifier: REL_POL_PO,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
