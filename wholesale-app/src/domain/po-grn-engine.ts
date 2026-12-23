import { roundCurrency } from 'src/domain/gst-engine';

export type PoStatus = 'DRAFT' | 'ISSUED' | 'PARTIAL' | 'RECEIVED' | 'CANCELLED';

export type PoLineState = {
  id: string;
  productId: string;
  orderedQty: number;
  receivedQty: number;
  unitRate: number;
  multiplierToBase: number;
};

export type GrnReceiveItem = {
  poLineId: string;
  batchNumber: string;
  receivedQty: number;
  unitRate?: number;
  mfgDateIso?: string;
  expiryDateIso?: string;
  rackLocation?: string;
};

export type GrnBatchPlan = {
  productId: string;
  poLineId: string;
  batchNumber: string;
  baseQtyAdded: number;
  purchaseRatePerBase: number;
  landingCostPerBase: number;
  mfgDateIso?: string;
  expiryDateIso?: string;
  rackLocation?: string;
};

export type GrnLineUpdate = {
  poLineId: string;
  newReceivedQty: number;
};

export type GrnReceiptPlan = {
  batchesToUpsert: GrnBatchPlan[];
  poLineUpdates: GrnLineUpdate[];
  nextPoStatus: PoStatus;
  totalBaseUnitsReceived: number;
  totalGoodsValue: number;
  freightAllocated: number;
  totalBillAmount: number;
};

export const computePurchaseOrderStatus = (
  lines: Array<{ orderedQty: number; receivedQty: number }>,
  currentStatus: PoStatus,
): PoStatus => {
  if (currentStatus === 'CANCELLED') {
    return 'CANCELLED';
  }
  if (lines.length === 0) {
    return currentStatus;
  }

  const totalOrdered = lines.reduce((sum, line) => sum + line.orderedQty, 0);
  const totalReceived = lines.reduce((sum, line) => sum + line.receivedQty, 0);

  if (totalReceived <= 0) {
    return currentStatus === 'DRAFT' ? 'DRAFT' : 'ISSUED';
  }
  const allFulfilled = lines.every((line) => line.receivedQty >= line.orderedQty);
  if (allFulfilled && totalOrdered > 0) {
    return 'RECEIVED';
  }
  return 'PARTIAL';
};

export const planGoodsReceipt = (params: {
  poLines: PoLineState[];
  currentPoStatus: PoStatus;
  items: GrnReceiveItem[];
  freightAndHandlingCost?: number;
  allowOverReceive?: boolean;
}): GrnReceiptPlan => {
  if (params.currentPoStatus === 'CANCELLED') {
    throw new Error('Cannot receive stock against a cancelled purchase order');
  }
  if (params.items.length === 0) {
    throw new Error('GRN must contain at least one received item');
  }

  const poLineMap = new Map(params.poLines.map((line) => [line.id, { ...line }]));
  const freightCost = roundCurrency(Math.max(0, params.freightAndHandlingCost ?? 0));

  const itemValues = params.items.map((item) => {
    const poLine = poLineMap.get(item.poLineId);
    if (!poLine) {
      throw new Error(`Unknown PO line ID: ${item.poLineId}`);
    }
    if (item.receivedQty <= 0) {
      throw new Error(`Received qty must be positive for PO line ${item.poLineId}`);
    }
    const newTotal = poLine.receivedQty + item.receivedQty;
    if (!params.allowOverReceive && newTotal > poLine.orderedQty) {
      throw new Error(
        `Over-receiving PO line ${item.poLineId}: ordered ${poLine.orderedQty}, already received ${poLine.receivedQty}, attempted ${item.receivedQty}`,
      );
    }
    const rate = item.unitRate ?? poLine.unitRate;
    return roundCurrency(item.receivedQty * rate);
  });

  const totalGoodsValue = roundCurrency(
    itemValues.reduce((sum, value) => sum + value, 0),
  );

  let freightRemaining = freightCost;
  const batchesToUpsert: GrnBatchPlan[] = [];
  const lineUpdatesMap = new Map<string, number>();
  let totalBaseUnitsReceived = 0;

  params.items.forEach((item, index) => {
    const poLine = poLineMap.get(item.poLineId)!;
    const multiplier = poLine.multiplierToBase > 0 ? poLine.multiplierToBase : 1;
    const baseQty = item.receivedQty * multiplier;
    const ratePerPack = item.unitRate ?? poLine.unitRate;
    const purchaseRatePerBase = roundCurrency(ratePerPack / multiplier);

    // Allocate freight pro-rata by line value; last line absorbs rounding paisa.
    const isLast = index === params.items.length - 1;
    const allocatedFreight =
      totalGoodsValue > 0
        ? isLast
          ? roundCurrency(freightRemaining)
          : roundCurrency((freightCost * itemValues[index]) / totalGoodsValue)
        : 0;
    freightRemaining = roundCurrency(freightRemaining - allocatedFreight);

    const landingCostPerBase = roundCurrency(
      purchaseRatePerBase + allocatedFreight / baseQty,
    );

    batchesToUpsert.push({
      productId: poLine.productId,
      poLineId: poLine.id,
      batchNumber: item.batchNumber.trim(),
      baseQtyAdded: baseQty,
      purchaseRatePerBase,
      landingCostPerBase,
      mfgDateIso: item.mfgDateIso,
      expiryDateIso: item.expiryDateIso,
      rackLocation: item.rackLocation?.trim(),
    });

    poLine.receivedQty += item.receivedQty;
    lineUpdatesMap.set(poLine.id, poLine.receivedQty);
    totalBaseUnitsReceived += baseQty;
  });

  const nextPoStatus = computePurchaseOrderStatus(
    Array.from(poLineMap.values()),
    params.currentPoStatus,
  );

  return {
    batchesToUpsert,
    poLineUpdates: Array.from(lineUpdatesMap.entries()).map(
      ([poLineId, newReceivedQty]) => ({ poLineId, newReceivedQty }),
    ),
    nextPoStatus,
    totalBaseUnitsReceived,
    totalGoodsValue,
    freightAllocated: freightCost,
    totalBillAmount: roundCurrency(totalGoodsValue + freightCost),
  };
};
