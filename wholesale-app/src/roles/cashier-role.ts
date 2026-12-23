import { defineApplicationRole } from 'twenty-sdk/define';

import { ROLE_CASHIER_ID } from 'src/constants/universal-identifiers';

export default defineApplicationRole({
  universalIdentifier: ROLE_CASHIER_ID,
  label: 'SimpleDeck Cashier',
  description: 'Counter staff role for barcode billing, holding bills, receipts, and WhatsApp invoices.',
  canReadAllObjectRecords: true,
  canUpdateAllObjectRecords: true,
  canSoftDeleteAllObjectRecords: false,
  canDestroyAllObjectRecords: false,
  canAccessAllTools: false,
  canBeAssignedToAgents: false,
  canBeAssignedToUsers: true,
  canBeAssignedToApiKeys: false,
});
