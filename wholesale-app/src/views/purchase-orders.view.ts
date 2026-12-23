import { defineView } from 'twenty-sdk/define';

import {
  OBJ_PURCHASE_ORDER,
  VIEW_PURCHASE_ORDERS,
  F_PO_NUMBER,
  F_PO_STATUS,
  F_PO_ORDER_DATE,
  F_PO_EXPECTED_DATE,
  F_PO_GRAND_TOTAL,
} from 'src/constants/universal-identifiers';

export default defineView({
  universalIdentifier: VIEW_PURCHASE_ORDERS,
  name: 'All Purchase Orders',
  objectUniversalIdentifier: OBJ_PURCHASE_ORDER,
  icon: 'IconShoppingCart',
  position: 0,
  fields: [
    {
      universalIdentifier: 'e30ede0e-8454-40e3-a0a9-996a1d10aa9d',
      fieldMetadataUniversalIdentifier: F_PO_NUMBER,
      position: 0,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: 'b36b61ad-f6f0-4b34-86f6-e5e9515c9e61',
      fieldMetadataUniversalIdentifier: F_PO_STATUS,
      position: 1,
      isVisible: true,
      size: 110,
    },
    {
      universalIdentifier: '217372e5-6f0c-4d67-8e37-ed62950c3910',
      fieldMetadataUniversalIdentifier: F_PO_ORDER_DATE,
      position: 2,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: '27feb603-6ce2-4e63-a288-f90c9ef5a752',
      fieldMetadataUniversalIdentifier: F_PO_EXPECTED_DATE,
      position: 3,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: 'dab6863c-246b-47ea-991e-d285c51e8937',
      fieldMetadataUniversalIdentifier: F_PO_GRAND_TOTAL,
      position: 4,
      isVisible: true,
      size: 130,
    },
  ],
});
