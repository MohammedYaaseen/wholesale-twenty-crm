import { defineView } from 'twenty-sdk/define';

import {
  OBJ_SALES_INVOICE,
  VIEW_SALES_INVOICES,
  F_SI_NUMBER,
  F_SI_STATUS,
  F_SI_DATE,
  F_SI_GRAND_TOTAL,
  F_SI_BALANCE,
  F_SI_PAY_STATUS,
  F_SI_COUNTER,
} from 'src/constants/universal-identifiers';

export default defineView({
  universalIdentifier: VIEW_SALES_INVOICES,
  name: 'All Invoices',
  objectUniversalIdentifier: OBJ_SALES_INVOICE,
  icon: 'IconFileInvoice',
  position: 0,
  fields: [
    {
      universalIdentifier: 'ae42aa28-0961-4f16-8dc6-36340bf4e898',
      fieldMetadataUniversalIdentifier: F_SI_NUMBER,
      position: 0,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: '3b56d511-b1bb-4980-8aa4-5978b52a2a3d',
      fieldMetadataUniversalIdentifier: F_SI_STATUS,
      position: 1,
      isVisible: true,
      size: 110,
    },
    {
      universalIdentifier: 'd97a42a6-5ba9-4b66-a998-c1d8b4aee05b',
      fieldMetadataUniversalIdentifier: F_SI_DATE,
      position: 2,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: 'be34aaed-ef6f-44f0-95a6-cc833f0d6e9b',
      fieldMetadataUniversalIdentifier: F_SI_GRAND_TOTAL,
      position: 3,
      isVisible: true,
      size: 130,
    },
    {
      universalIdentifier: '47029752-b650-4675-a392-b20ab5db59da',
      fieldMetadataUniversalIdentifier: F_SI_BALANCE,
      position: 4,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: '2fb93e50-b381-4f7c-9c8c-409d4e5155cf',
      fieldMetadataUniversalIdentifier: F_SI_PAY_STATUS,
      position: 5,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: '7eb4aa10-0e13-46b4-8c66-371b952e3b0d',
      fieldMetadataUniversalIdentifier: F_SI_COUNTER,
      position: 6,
      isVisible: true,
      size: 100,
    },
  ],
});
