import { defineView } from 'twenty-sdk/define';

import {
  OBJ_PAYMENT_RECEIPT,
  VIEW_PAYMENT_RECEIPTS,
  F_PAY_NUMBER,
  F_PAY_MODE,
  F_PAY_AMOUNT,
  F_PAY_PAID_AT,
  F_PAY_CHEQUE_STATUS,
} from 'src/constants/universal-identifiers';

export default defineView({
  universalIdentifier: VIEW_PAYMENT_RECEIPTS,
  name: 'All Receipts',
  objectUniversalIdentifier: OBJ_PAYMENT_RECEIPT,
  icon: 'IconCash',
  position: 0,
  fields: [
    {
      universalIdentifier: '6096ff99-0a17-4b72-b453-1d71fd5cbf37',
      fieldMetadataUniversalIdentifier: F_PAY_NUMBER,
      position: 0,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '3eba1bb4-605e-4138-9c23-daad4bb7922c',
      fieldMetadataUniversalIdentifier: F_PAY_MODE,
      position: 1,
      isVisible: true,
      size: 110,
    },
    {
      universalIdentifier: '76bfdbb7-6526-4394-85f8-cd397c35e118',
      fieldMetadataUniversalIdentifier: F_PAY_AMOUNT,
      position: 2,
      isVisible: true,
      size: 130,
    },
    {
      universalIdentifier: 'a7d9ae37-ef63-40c7-b733-9bde1dc6e1fd',
      fieldMetadataUniversalIdentifier: F_PAY_PAID_AT,
      position: 3,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '124d8a7b-a458-4bf7-92b7-985c08584b3a',
      fieldMetadataUniversalIdentifier: F_PAY_CHEQUE_STATUS,
      position: 4,
      isVisible: true,
      size: 120,
    },
  ],
});
