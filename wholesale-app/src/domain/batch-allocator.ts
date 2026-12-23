export type BatchAllocationStrategy = 'FEFO' | 'FIFO';

export type AllocatableBatch = {
  id: string;
  batchNumber: string;
  qtyAvailable: number;
  receivedAtIso: string;
  expiryDateIso?: string;
};

export type BatchAllocationItem = {
  batchId: string;
  batchNumber: string;
  qtyAllocated: number;
};

export type BatchAllocationResult = {
  allocations: BatchAllocationItem[];
  shortfallQty: number;
};

export const isBatchExpired = (
  batch: AllocatableBatch,
  asOfDateIso: string,
): boolean => {
  if (!batch.expiryDateIso) {
    return false;
  }
  return batch.expiryDateIso.slice(0, 10) < asOfDateIso.slice(0, 10);
};

export const isBatchNearExpiry = (
  batch: AllocatableBatch,
  asOfDateIso: string,
  thresholdDays: number,
): boolean => {
  if (!batch.expiryDateIso) {
    return false;
  }
  const asOfMs = Date.parse(asOfDateIso.slice(0, 10));
  const expiryMs = Date.parse(batch.expiryDateIso.slice(0, 10));
  const diffDays = (expiryMs - asOfMs) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= thresholdDays;
};

export const allocateStockBatches = (params: {
  batches: AllocatableBatch[];
  requestedQty: number;
  strategy?: BatchAllocationStrategy;
  asOfDateIso: string;
  preferredBatchId?: string;
  allowNegativeStock?: boolean;
}): BatchAllocationResult => {
  if (params.requestedQty <= 0) {
    throw new Error('Requested quantity must be positive');
  }

  const strategy = params.strategy ?? 'FEFO';
  const eligible = params.batches.filter(
    (batch) =>
      batch.qtyAvailable > 0 && !isBatchExpired(batch, params.asOfDateIso),
  );

  const sorted = [...eligible].sort((left, right) => {
    if (params.preferredBatchId) {
      if (left.id === params.preferredBatchId) {
        return -1;
      }
      if (right.id === params.preferredBatchId) {
        return 1;
      }
    }

    if (strategy === 'FEFO') {
      const leftExpiry = left.expiryDateIso ?? '9999-12-31';
      const rightExpiry = right.expiryDateIso ?? '9999-12-31';
      if (leftExpiry !== rightExpiry) {
        return leftExpiry.localeCompare(rightExpiry);
      }
    }

    return left.receivedAtIso.localeCompare(right.receivedAtIso);
  });

  const allocations: BatchAllocationItem[] = [];
  let remaining = params.requestedQty;

  for (const batch of sorted) {
    if (remaining <= 0) {
      break;
    }
    const take = Math.min(batch.qtyAvailable, remaining);
    allocations.push({
      batchId: batch.id,
      batchNumber: batch.batchNumber,
      qtyAllocated: take,
    });
    remaining -= take;
  }

  if (remaining > 0 && !params.allowNegativeStock) {
    throw new Error(
      `Insufficient unexpired stock: requested ${params.requestedQty}, short by ${remaining}`,
    );
  }

  return {
    allocations,
    shortfallQty: remaining,
  };
};
