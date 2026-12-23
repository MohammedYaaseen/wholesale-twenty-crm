import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  NAV_PURCHASE_ORDERS,
  VIEW_PURCHASE_ORDERS,
} from 'src/constants/universal-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: NAV_PURCHASE_ORDERS,
  name: 'Purchase Orders',
  icon: 'IconShoppingCart',
  color: 'purple',
  position: 3,
  type: NavigationMenuItemType.VIEW,
  viewUniversalIdentifier: VIEW_PURCHASE_ORDERS,
});
