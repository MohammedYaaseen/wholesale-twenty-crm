import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  F_POL_DISCOUNT,
  F_POL_GST_RATE,
  F_POL_HSN,
  F_POL_LINE_TOTAL,
  F_POL_NAME,
  F_POL_ORDERED_QTY,
  F_POL_RECEIVED_QTY,
  F_POL_TAX_AMOUNT,
  F_POL_TAXABLE,
  F_POL_UNIT_CODE,
  F_POL_UNIT_RATE,
  OBJ_PURCHASE_ORDER_LINE,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: OBJ_PURCHASE_ORDER_LINE,
  nameSingular: 'purchaseOrderLine',
  namePlural: 'purchaseOrderLines',
  labelSingular: 'PO Line',
  labelPlural: 'PO Lines',
  description: 'Individual item row on a purchase order.',
  icon: 'IconList',
  labelIdentifierFieldMetadataUniversalIdentifier: F_POL_NAME,
  fields: [
    { universalIdentifier: F_POL_NAME, type: FieldType.TEXT, name: 'name', label: 'Line Label', icon: 'IconAbc' },
    { universalIdentifier: F_POL_ORDERED_QTY, type: FieldType.NUMBER, name: 'orderedQty', label: 'Ordered Qty', icon: 'IconNumbers', defaultValue: 0 },
    { universalIdentifier: F_POL_RECEIVED_QTY, type: FieldType.NUMBER, name: 'receivedQty', label: 'Received Qty', icon: 'IconChecks', defaultValue: 0 },
    { universalIdentifier: F_POL_UNIT_CODE, type: FieldType.TEXT, name: 'unitCode', label: 'Unit', icon: 'IconBox', defaultValue: "'PCS'" },
    { universalIdentifier: F_POL_UNIT_RATE, type: FieldType.NUMBER, name: 'unitRate', label: 'Unit Rate', icon: 'IconCurrencyRupee', defaultValue: 0 },
    { universalIdentifier: F_POL_DISCOUNT, type: FieldType.NUMBER, name: 'discountPercent', label: 'Discount %', icon: 'IconPercentage', defaultValue: 0 },
    { universalIdentifier: F_POL_HSN, type: FieldType.TEXT, name: 'hsnCode', label: 'HSN', icon: 'IconReceiptTax' },
    { universalIdentifier: F_POL_GST_RATE, type: FieldType.NUMBER, name: 'gstRatePercent', label: 'GST %', icon: 'IconPercentage', defaultValue: 18 },
    { universalIdentifier: F_POL_TAXABLE, type: FieldType.NUMBER, name: 'taxableValue', label: 'Taxable Value', icon: 'IconCurrencyRupee', defaultValue: 0 },
    { universalIdentifier: F_POL_TAX_AMOUNT, type: FieldType.NUMBER, name: 'taxAmount', label: 'Tax Amount', icon: 'IconReceiptTax', defaultValue: 0 },
    { universalIdentifier: F_POL_LINE_TOTAL, type: FieldType.NUMBER, name: 'lineTotal', label: 'Line Total', icon: 'IconCurrencyRupee', defaultValue: 0 },
  ],
});
