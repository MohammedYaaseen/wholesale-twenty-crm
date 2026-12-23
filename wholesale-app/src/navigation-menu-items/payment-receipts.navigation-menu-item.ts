import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  NAV_PAYMENT_RECEIPTS,
  VIEW_PAYMENT_RECEIPTS,
} from 'src/constants/universal-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: NAV_PAYMENT_RECEIPTS,
  name: 'Payments',
  icon: 'IconCash',
  color: 'jade',
  position: 5,
  type: NavigationMenuItemType.VIEW,
  viewUniversalIdentifier: VIEW_PAYMENT_RECEIPTS,
});
