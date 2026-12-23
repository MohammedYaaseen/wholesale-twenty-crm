import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  DOC_TYPE_CREDIT_NOTE,
  DOC_TYPE_PURCHASE_ORDER,
  DOC_TYPE_TAX_INVOICE,
  F_IS_COUNTER,
  F_IS_DOC_TYPE,
  F_IS_FY,
  F_IS_IS_ACTIVE,
  F_IS_NAME,
  F_IS_NEXT_NUMBER,
  F_IS_PAD_LENGTH,
  F_IS_PREFIX,
  OBJ_INVOICE_SERIES,
  OPT_00,
  OPT_01,
  OPT_02,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: OBJ_INVOICE_SERIES,
  nameSingular: 'invoiceSeries',
  namePlural: 'invoiceSeriesList',
  labelSingular: 'Invoice Series',
  labelPlural: 'Invoice Series',
  description: 'Atomic GST document numbering sequences per financial year and counter.',
  icon: 'IconHash',
  labelIdentifierFieldMetadataUniversalIdentifier: F_IS_NAME,
  fields: [
    { universalIdentifier: F_IS_NAME, type: FieldType.TEXT, name: 'name', label: 'Series Name', icon: 'IconAbc' },
    {
      universalIdentifier: F_IS_DOC_TYPE,
      type: FieldType.SELECT,
      name: 'documentType',
      label: 'Document Type',
      icon: 'IconFileInvoice',
      defaultValue: `'${DOC_TYPE_TAX_INVOICE}'`,
      options: [
        { id: OPT_00, value: DOC_TYPE_TAX_INVOICE, label: 'Tax Invoice', color: 'blue', position: 0 },
        { id: OPT_01, value: DOC_TYPE_CREDIT_NOTE, label: 'Credit Note', color: 'orange', position: 1 },
        { id: OPT_02, value: DOC_TYPE_PURCHASE_ORDER, label: 'Purchase Order', color: 'purple', position: 2 },
      ],
    },
    { universalIdentifier: F_IS_FY, type: FieldType.TEXT, name: 'financialYear', label: 'Financial Year', icon: 'IconCalendar' },
    { universalIdentifier: F_IS_PREFIX, type: FieldType.TEXT, name: 'prefix', label: 'Prefix', icon: 'IconAbc' },
    { universalIdentifier: F_IS_NEXT_NUMBER, type: FieldType.NUMBER, name: 'nextNumber', label: 'Next Number', icon: 'IconHash', defaultValue: 1 },
    { universalIdentifier: F_IS_PAD_LENGTH, type: FieldType.NUMBER, name: 'padLength', label: 'Zero Pad Length', icon: 'IconHash', defaultValue: 5 },
    { universalIdentifier: F_IS_COUNTER, type: FieldType.TEXT, name: 'counterName', label: 'Counter', icon: 'IconDeviceDesktop' },
    { universalIdentifier: F_IS_IS_ACTIVE, type: FieldType.BOOLEAN, name: 'isActive', label: 'Active', icon: 'IconCheck', defaultValue: true },
  ],
});
