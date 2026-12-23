import { defineApplicationRole, SystemPermissionFlag } from 'twenty-sdk/define';

import {
  APP_DISPLAY_NAME,
  ROLE_DEFAULT_ID,
} from 'src/constants/universal-identifiers';

// Role used by SimpleDeck logic functions for atomic invoice posting and PDFs.
export default defineApplicationRole({
  universalIdentifier: ROLE_DEFAULT_ID,
  label: `${APP_DISPLAY_NAME} default role`,
  description: 'Internal role used by SimpleDeck billing, inventory, and PDF logic functions.',
  canReadAllObjectRecords: true,
  canUpdateAllObjectRecords: true,
  canSoftDeleteAllObjectRecords: false,
  canDestroyAllObjectRecords: false,
  canAccessAllTools: true,
  canBeAssignedToAgents: true,
  canBeAssignedToUsers: false,
  canBeAssignedToApiKeys: false,
  permissionFlagUniversalIdentifiers: [SystemPermissionFlag.UPLOAD_FILE],
});
