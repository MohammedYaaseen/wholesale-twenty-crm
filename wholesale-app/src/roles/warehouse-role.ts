import { defineApplicationRole } from 'twenty-sdk/define';

import { ROLE_WAREHOUSE_ID } from 'src/constants/universal-identifiers';

export default defineApplicationRole({
  universalIdentifier: ROLE_WAREHOUSE_ID,
  label: 'SimpleDeck Warehouse',
  description: 'Storekeeper role for GRN receiving, batch tracking, expiry checks, and stock counts.',
  canReadAllObjectRecords: true,
  canUpdateAllObjectRecords: true,
  canSoftDeleteAllObjectRecords: false,
  canDestroyAllObjectRecords: false,
  canAccessAllTools: false,
  canBeAssignedToAgents: false,
  canBeAssignedToUsers: true,
  canBeAssignedToApiKeys: false,
});
