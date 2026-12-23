import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  OBJ_PRODUCT,
  OBJ_PURCHASE_ORDER_LINE,
  REL_POL_PRODUCT,
  REL_PRODUCT_POLS,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: REL_PRODUCT_POLS,
  objectUniversalIdentifier: OBJ_PRODUCT,
  type: FieldType.RELATION,
  name: 'purchaseOrderLines',
  label: 'PO Lines',
  icon: 'IconList',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJ_PURCHASE_ORDER_LINE,
  relationTargetFieldMetadataUniversalIdentifier: REL_POL_PRODUCT,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
