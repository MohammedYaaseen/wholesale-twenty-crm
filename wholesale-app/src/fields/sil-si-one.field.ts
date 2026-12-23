import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_SALES_INVOICE,
  OBJ_SALES_INVOICE_LINE,
  REL_SIL_SI,
  REL_SI_LINES,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_SI_LINES,
  objectUniversalIdentifier: OBJ_SALES_INVOICE,
  type: FieldType.RELATION,
  name: 'lines',
  label: 'Invoice Lines',
  icon: 'IconListDetails',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_SALES_INVOICE_LINE,
  relationTargetFieldMetadataUniversalIdentifier: REL_SIL_SI,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
