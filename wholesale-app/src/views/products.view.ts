import { defineView } from 'twenty-sdk/define';

import {
  OBJ_PRODUCT,
  VIEW_PRODUCTS,
  F_PR_NAME,
  F_PR_SKU,
  F_PR_BARCODE,
  F_PR_HSN,
  F_PR_GST_RATE,
  F_PR_MRP,
  F_PR_WHOLESALE_RATE,
} from 'src/constants/universal-identifiers';

export default defineView({
  universalIdentifier: VIEW_PRODUCTS,
  name: 'All Products',
  objectUniversalIdentifier: OBJ_PRODUCT,
  icon: 'IconPackage',
  position: 0,
  fields: [
    {
      universalIdentifier: '795d8bc0-03a2-4370-af82-da436e539a79',
      fieldMetadataUniversalIdentifier: F_PR_NAME,
      position: 0,
      isVisible: true,
      size: 240,
    },
    {
      universalIdentifier: '44f36732-03d8-42e0-bcf4-aa15397dabd3',
      fieldMetadataUniversalIdentifier: F_PR_SKU,
      position: 1,
      isVisible: true,
      size: 130,
    },
    {
      universalIdentifier: '66626b14-4031-4a57-b09c-3dbc4ee8ae4b',
      fieldMetadataUniversalIdentifier: F_PR_BARCODE,
      position: 2,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: 'db2e642b-4e2d-4ddc-b5b2-46c45ae68309',
      fieldMetadataUniversalIdentifier: F_PR_HSN,
      position: 3,
      isVisible: true,
      size: 100,
    },
    {
      universalIdentifier: '75585633-89ce-4c50-b869-7dc92c73faa9',
      fieldMetadataUniversalIdentifier: F_PR_GST_RATE,
      position: 4,
      isVisible: true,
      size: 80,
    },
    {
      universalIdentifier: '1e6bb3f8-e32f-4e8f-9437-527e2c357b9c',
      fieldMetadataUniversalIdentifier: F_PR_MRP,
      position: 5,
      isVisible: true,
      size: 110,
    },
    {
      universalIdentifier: '1f083165-f32e-4130-b6d2-9f939743d9e6',
      fieldMetadataUniversalIdentifier: F_PR_WHOLESALE_RATE,
      position: 6,
      isVisible: true,
      size: 130,
    },
  ],
});
