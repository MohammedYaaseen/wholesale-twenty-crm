import { defineApplicationRole, SystemPermissionFlag } from 'twenty-sdk/define';

import { ROLE_MANAGER_ID } from 'src/constants/universal-identifiers';

export default defineApplicationRole({
  universalIdentifier: ROLE_MANAGER_ID,
  label: 'SimpleDeck Manager',
  description: 'Manager role for PO approval, credit-limit overrides, stock adjustments, and GST reports.',
  canReadAllObjectRecords: true,
  canUpdateAllObjectRecords: true,
  canSoftDeleteAllObjectRecords: true,
  canDestroyAllObjectRecords: false,
  canAccessAllTools: true,
  canBeAssignedToAgents: false,
  canBeAssignedToUsers: true,
  canBeAssignedToApiKeys: false,
  permissionFlagUniversalIdentifiers: [SystemPermissionFlag.UPLOAD_FILE],
});
