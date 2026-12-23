import { defineApplication } from 'twenty-sdk/define';

import {
  APP_DESCRIPTION,
  APP_DISPLAY_NAME,
  APPLICATION_ID,
} from 'src/constants/universal-identifiers';

// Default app role in src/roles/default-role.ts is picked up automatically.
export default defineApplication({
  universalIdentifier: APPLICATION_ID,
  displayName: APP_DISPLAY_NAME,
  description: APP_DESCRIPTION,
  author: 'SimpleDeck',
  category: 'Sales',
});
