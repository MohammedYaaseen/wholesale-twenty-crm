import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  F_GRN_NOTES,
  F_GRN_NUMBER,
  F_GRN_RECEIVED_DATE,
  F_GRN_STATUS,
  F_GRN_SUPPLIER_INV,
  GRN_STATUS_DRAFT,
  GRN_STATUS_POSTED,
  OBJ_GOODS_RECEIPT,
  OPT_17,
  OPT_18,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: OBJ_GOODS_RECEIPT,
  nameSingular: 'goodsReceipt',
  namePlural: 'goodsReceipts',
  labelSingular: 'Goods Receipt (GRN)',
  labelPlural: 'Goods Receipts (GRN)',
  description: 'Goods receipt note receiving supplier stock into inventory batches.',
  icon: 'IconTruckDelivery',
  labelIdentifierFieldMetadataUniversalIdentifier: F_GRN_NUMBER,
  fields: [
    { universalIdentifier: F_GRN_NUMBER, type: FieldType.TEXT, name: 'grnNumber', label: 'GRN Number', icon: 'IconHash', isUnique: true },
    { universalIdentifier: F_GRN_RECEIVED_DATE, type: FieldType.DATE, name: 'receivedDate', label: 'Received Date', icon: 'IconCalendar' },
    { universalIdentifier: F_GRN_SUPPLIER_INV, type: FieldType.TEXT, name: 'supplierInvoiceNumber', label: 'Supplier Inv No.', icon: 'IconFileInvoice' },
    {
      universalIdentifier: F_GRN_STATUS,
      type: FieldType.SELECT,
      name: 'status',
      label: 'Status',
      icon: 'IconProgress',
      defaultValue: `'${GRN_STATUS_DRAFT}'`,
      options: [
        { id: OPT_17, value: GRN_STATUS_DRAFT, label: 'Draft', color: 'gray', position: 0 },
        { id: OPT_18, value: GRN_STATUS_POSTED, label: 'Posted', color: 'green', position: 1 },
      ],
    },
    { universalIdentifier: F_GRN_NOTES, type: FieldType.TEXT, name: 'notes', label: 'Notes', icon: 'IconNotes' },
  ],
});
