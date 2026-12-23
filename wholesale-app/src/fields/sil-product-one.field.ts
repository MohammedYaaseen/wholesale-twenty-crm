import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PRODUCT,
  OBJ_SALES_INVOICE_LINE,
  REL_PRODUCT_SILS,
  REL_SIL_PRODUCT,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_PRODUCT_SILS,
  objectUniversalIdentifier: OBJ_PRODUCT,
  type: FieldType.RELATION,
  name: 'salesInvoiceLines',
  label: 'Invoice Lines',
  icon: 'IconListDetails',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_SALES_INVOICE_LINE,
  relationTargetFieldMetadataUniversalIdentifier: REL_SIL_PRODUCT,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
