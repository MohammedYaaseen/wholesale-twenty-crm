import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OBJ_SALES_INVOICE,
  REL_COMPANY_SIS,
  REL_SI_RETAILER,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_SI_RETAILER,
  objectUniversalIdentifier: OBJ_SALES_INVOICE,
  type: FieldType.RELATION,
  name: 'retailer',
  label: 'Retailer',
  icon: 'IconBuildingStore',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: REL_COMPANY_SIS,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'retailerId',
  },
});
