import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OBJ_CREDIT_NOTE,
  REL_CN_RETAILER,
  REL_COMPANY_CNS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_CN_RETAILER,
  objectUniversalIdentifier: OBJ_CREDIT_NOTE,
  type: FieldType.RELATION,
  name: 'retailer',
  label: 'Retailer',
  icon: 'IconBuildingStore',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: REL_COMPANY_CNS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'retailerId',
  },
});
