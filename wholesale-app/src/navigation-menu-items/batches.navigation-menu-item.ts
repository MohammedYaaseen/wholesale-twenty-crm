import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  NAV_BATCHES,
  VIEW_BATCHES,
} from 'src/constants/universal-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: NAV_BATCHES,
  name: 'Stock Batches',
  icon: 'IconStack2',
  color: 'amber',
  position: 1,
  type: NavigationMenuItemType.VIEW,
  viewUniversalIdentifier: VIEW_BATCHES,
});
