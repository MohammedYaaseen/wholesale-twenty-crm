import { defineView } from 'twenty-sdk/define';

import {
  OBJ_LEDGER_ENTRY,
  VIEW_LEDGER_ENTRIES,
  F_LE_NAME,
  F_LE_TYPE,
  F_LE_DATE,
  F_LE_DEBIT,
  F_LE_CREDIT,
  F_LE_RUNNING_BAL,
} from 'src/constants/universal-identifiers';

export default defineView({
  universalIdentifier: VIEW_LEDGER_ENTRIES,
  name: 'All Ledger Entries',
  objectUniversalIdentifier: OBJ_LEDGER_ENTRY,
  icon: 'IconBook',
  position: 0,
  fields: [
    {
      universalIdentifier: 'b39d70e7-d372-45e0-b63b-4399e1b0df11',
      fieldMetadataUniversalIdentifier: F_LE_NAME,
      position: 0,
      isVisible: true,
      size: 220,
    },
    {
      universalIdentifier: 'b37b6124-f054-4908-9b49-cb19b4f56ad5',
      fieldMetadataUniversalIdentifier: F_LE_TYPE,
      position: 1,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: 'dd4572fa-9fdd-4430-96a0-52bb742f9c43',
      fieldMetadataUniversalIdentifier: F_LE_DATE,
      position: 2,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: 'd56cc87a-0fed-4792-bb4c-a83acadb4dd3',
      fieldMetadataUniversalIdentifier: F_LE_DEBIT,
      position: 3,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: 'a89b2fb7-39f3-4e1b-b332-28455f442ce9',
      fieldMetadataUniversalIdentifier: F_LE_CREDIT,
      position: 4,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: '0a768153-f4d5-44a8-becc-aa6ee90c0bba',
      fieldMetadataUniversalIdentifier: F_LE_RUNNING_BAL,
      position: 5,
      isVisible: true,
      size: 130,
    },
  ],
});
