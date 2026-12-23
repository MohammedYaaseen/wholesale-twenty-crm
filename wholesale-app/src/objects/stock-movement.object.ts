import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  F_SM_MOVED_AT,
  F_SM_NAME,
  F_SM_NOTE,
  F_SM_QTY_DELTA,
  F_SM_REF,
  F_SM_TYPE,
  MOVEMENT_ADJUST,
  MOVEMENT_IN_GRN,
  MOVEMENT_IN_RETURN,
  MOVEMENT_OUT_DAMAGE,
  MOVEMENT_OUT_SALE,
  OBJ_STOCK_MOVEMENT,
  OPT_07,
  OPT_08,
  OPT_09,
  OPT_10,
  OPT_11,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: OBJ_STOCK_MOVEMENT,
  nameSingular: 'stockMovement',
  namePlural: 'stockMovements',
  labelSingular: 'Stock Movement',
  labelPlural: 'Stock Movements',
  description: 'Immutable audit ledger for every batch quantity change.',
  icon: 'IconArrowsTransferDown',
  labelIdentifierFieldMetadataUniversalIdentifier: F_SM_NAME,
  fields: [
    { universalIdentifier: F_SM_NAME, type: FieldType.TEXT, name: 'name', label: 'Summary', icon: 'IconAbc' },
    {
      universalIdentifier: F_SM_TYPE,
      type: FieldType.SELECT,
      name: 'movementType',
      label: 'Type',
      icon: 'IconArrowsLeftRight',
      defaultValue: `'${MOVEMENT_IN_GRN}'`,
      options: [
        { id: OPT_07, value: MOVEMENT_IN_GRN, label: 'GRN In', color: 'green', position: 0 },
        { id: OPT_08, value: MOVEMENT_OUT_SALE, label: 'Sale Out', color: 'blue', position: 1 },
        { id: OPT_09, value: MOVEMENT_IN_RETURN, label: 'Return In', color: 'cyan', position: 2 },
        { id: OPT_10, value: MOVEMENT_OUT_DAMAGE, label: 'Damage Out', color: 'red', position: 3 },
        { id: OPT_11, value: MOVEMENT_ADJUST, label: 'Adjustment', color: 'amber', position: 4 },
      ],
    },
    { universalIdentifier: F_SM_QTY_DELTA, type: FieldType.NUMBER, name: 'qtyDelta', label: 'Qty Delta', icon: 'IconNumbers', defaultValue: 0 },
    { universalIdentifier: F_SM_REF, type: FieldType.TEXT, name: 'referenceNumber', label: 'Reference No.', icon: 'IconHash' },
    { universalIdentifier: F_SM_NOTE, type: FieldType.TEXT, name: 'note', label: 'Note', icon: 'IconNotes' },
    { universalIdentifier: F_SM_MOVED_AT, type: FieldType.DATE_TIME, name: 'movedAt', label: 'Moved At', icon: 'IconClock' },
  ],
});
