import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  NAV_SALES_INVOICES,
  VIEW_SALES_INVOICES,
} from 'src/constants/universal-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: NAV_SALES_INVOICES,
  name: 'Sales Invoices',
  icon: 'IconFileInvoice',
  color: 'green',
  position: 2,
  type: NavigationMenuItemType.VIEW,
  viewUniversalIdentifier: VIEW_SALES_INVOICES,
});
