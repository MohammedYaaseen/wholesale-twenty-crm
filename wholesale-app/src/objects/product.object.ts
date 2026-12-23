import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  F_PR_BARCODE,
  F_PR_BASE_UNIT,
  F_PR_CESS_RATE,
  F_PR_GST_RATE,
  F_PR_HSN,
  F_PR_IS_ACTIVE,
  F_PR_MOQ,
  F_PR_MRP,
  F_PR_NAME,
  F_PR_REORDER_LEVEL,
  F_PR_SKU,
  F_PR_TRACK_EXPIRY,
  F_PR_WHOLESALE_RATE,
  OBJ_PRODUCT,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: OBJ_PRODUCT,
  nameSingular: 'wholesaleProduct',
  namePlural: 'wholesaleProducts',
  labelSingular: 'Product',
  labelPlural: 'Products',
  description: 'Wholesale catalog item with HSN, GST slab, barcode, MRP, and base unit.',
  icon: 'IconPackage',
  labelIdentifierFieldMetadataUniversalIdentifier: F_PR_NAME,
  fields: [
    { universalIdentifier: F_PR_NAME, type: FieldType.TEXT, name: 'name', label: 'Product Name', icon: 'IconAbc' },
    { universalIdentifier: F_PR_SKU, type: FieldType.TEXT, name: 'sku', label: 'SKU', icon: 'IconTag', isUnique: true },
    { universalIdentifier: F_PR_BARCODE, type: FieldType.TEXT, name: 'barcode', label: 'Barcode', icon: 'IconBarcode', isUnique: true },
    { universalIdentifier: F_PR_HSN, type: FieldType.TEXT, name: 'hsnCode', label: 'HSN / SAC', icon: 'IconReceiptTax' },
    { universalIdentifier: F_PR_GST_RATE, type: FieldType.NUMBER, name: 'gstRatePercent', label: 'GST %', icon: 'IconPercentage', defaultValue: 18 },
    { universalIdentifier: F_PR_CESS_RATE, type: FieldType.NUMBER, name: 'cessPercent', label: 'Cess %', icon: 'IconPercentage', defaultValue: 0 },
    { universalIdentifier: F_PR_MRP, type: FieldType.NUMBER, name: 'mrp', label: 'MRP (INR)', icon: 'IconCurrencyRupee', defaultValue: 0 },
    { universalIdentifier: F_PR_BASE_UNIT, type: FieldType.TEXT, name: 'baseUnit', label: 'Base Unit', icon: 'IconBox', defaultValue: "'PCS'" },
    { universalIdentifier: F_PR_WHOLESALE_RATE, type: FieldType.NUMBER, name: 'defaultWholesaleRate', label: 'Default Wholesale Rate', icon: 'IconCurrencyRupee', defaultValue: 0 },
    { universalIdentifier: F_PR_MOQ, type: FieldType.NUMBER, name: 'minimumOrderQty', label: 'MOQ', icon: 'IconNumbers', defaultValue: 1 },
    { universalIdentifier: F_PR_REORDER_LEVEL, type: FieldType.NUMBER, name: 'reorderLevel', label: 'Reorder Level', icon: 'IconAlertTriangle', defaultValue: 10 },
    { universalIdentifier: F_PR_TRACK_EXPIRY, type: FieldType.BOOLEAN, name: 'trackExpiry', label: 'Track Expiry', icon: 'IconCalendarDue', defaultValue: false },
    { universalIdentifier: F_PR_IS_ACTIVE, type: FieldType.BOOLEAN, name: 'isActive', label: 'Active', icon: 'IconCheck', defaultValue: true },
  ],
});
