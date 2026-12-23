import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OBJ_SALES_INVOICE,
  REL_COMPANY_SIS,
  REL_SI_RETAILER,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_COMPANY_SIS,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'salesInvoices',
  label: 'Sales Invoices',
  icon: 'IconFileInvoice',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_SALES_INVOICE,
  relationTargetFieldMetadataUniversalIdentifier: REL_SI_RETAILER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
