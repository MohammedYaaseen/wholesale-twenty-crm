import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_GENERATED_DOCUMENT,
  OBJ_SALES_INVOICE,
  REL_GD_SI,
  REL_SI_GDS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_SI_GDS,
  objectUniversalIdentifier: OBJ_SALES_INVOICE,
  type: FieldType.RELATION,
  name: 'generatedDocuments',
  label: 'PDFs',
  icon: 'IconFileTypePdf',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_GENERATED_DOCUMENT,
  relationTargetFieldMetadataUniversalIdentifier: REL_GD_SI,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
