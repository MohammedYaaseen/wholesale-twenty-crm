import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  NAV_LEDGER_ENTRIES,
  VIEW_LEDGER_ENTRIES,
} from 'src/constants/universal-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: NAV_LEDGER_ENTRIES,
  name: 'Credit Ledger',
  icon: 'IconBook',
  color: 'cyan',
  position: 4,
  type: NavigationMenuItemType.VIEW,
  viewUniversalIdentifier: VIEW_LEDGER_ENTRIES,
});
