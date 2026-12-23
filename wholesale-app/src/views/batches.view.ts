import { defineView } from 'twenty-sdk/define';

import {
  OBJ_STOCK_BATCH,
  VIEW_BATCHES,
  F_SB_NUMBER,
  F_SB_STATUS,
  F_SB_QTY_AVAILABLE,
  F_SB_EXPIRY_DATE,
  F_SB_PURCHASE_RATE,
  F_SB_RACK,
} from 'src/constants/universal-identifiers';

export default defineView({
  universalIdentifier: VIEW_BATCHES,
  name: 'All Batches',
  objectUniversalIdentifier: OBJ_STOCK_BATCH,
  icon: 'IconStack2',
  position: 0,
  fields: [
    {
      universalIdentifier: '32329044-d1cb-479a-b834-f8e3d09a9a6c',
      fieldMetadataUniversalIdentifier: F_SB_NUMBER,
      position: 0,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: 'ca4a1fa2-eb1d-451c-87de-fc01a7bf76e2',
      fieldMetadataUniversalIdentifier: F_SB_STATUS,
      position: 1,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: '3e2fb80b-77a7-40e7-9ee5-65630468a313',
      fieldMetadataUniversalIdentifier: F_SB_QTY_AVAILABLE,
      position: 2,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: '504fd11e-626e-42ab-8df6-c9e5c6cd99ad',
      fieldMetadataUniversalIdentifier: F_SB_EXPIRY_DATE,
      position: 3,
      isVisible: true,
      size: 130,
    },
    {
      universalIdentifier: '263d78f9-1e94-4b09-aad5-65ec2a069474',
      fieldMetadataUniversalIdentifier: F_SB_PURCHASE_RATE,
      position: 4,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: 'd0b805b1-0650-42a6-844e-d56a909babd5',
      fieldMetadataUniversalIdentifier: F_SB_RACK,
      position: 5,
      isVisible: true,
      size: 100,
    },
  ],
});
