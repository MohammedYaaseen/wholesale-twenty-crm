import { isBatchExpired, isBatchNearExpiry } from 'src/domain/batch-allocator';

export type InventoryProductSummary = {
  id: string;
  name: string;
  sku: string;
  reorderLevel: number;
};

export type InventoryBatchRecord = {
  id: string;
  productId: string;
  batchNumber: string;
  qtyAvailable: number;
  receivedAtIso: string;
  expiryDateIso?: string;
};

export type LowStockAlert = {
  productId: string;
  productName: string;
  sku: string;
  availableUnexpiredQty: number;
  reorderLevel: number;
  shortfall: number;
};

export type ExpiryAlert = {
  batchId: string;
  productId: string;
  batchNumber: string;
  qtyAvailable: number;
  expiryDateIso: string;
  kind: 'EXPIRED' | 'NEAR_EXPIRY';
};

export const computeInventoryAlerts = (params: {
  products: InventoryProductSummary[];
  batches: InventoryBatchRecord[];
  asOfDateIso: string;
  nearExpiryThresholdDays?: number;
}): { lowStock: LowStockAlert[]; expiry: ExpiryAlert[] } => {
  const threshold = params.nearExpiryThresholdDays ?? 30;
  const availableByProduct = new Map<string, number>();
  const expiry: ExpiryAlert[] = [];

  for (const batch of params.batches) {
    if (batch.qtyAvailable <= 0) {
      continue;
    }

    const expired = isBatchExpired(batch, params.asOfDateIso);
    if (expired && batch.expiryDateIso) {
      expiry.push({
        batchId: batch.id,
        productId: batch.productId,
        batchNumber: batch.batchNumber,
        qtyAvailable: batch.qtyAvailable,
        expiryDateIso: batch.expiryDateIso,
        kind: 'EXPIRED',
      });
      continue;
    }

    if (batch.expiryDateIso && isBatchNearExpiry(batch, params.asOfDateIso, threshold)) {
      expiry.push({
        batchId: batch.id,
        productId: batch.productId,
        batchNumber: batch.batchNumber,
        qtyAvailable: batch.qtyAvailable,
        expiryDateIso: batch.expiryDateIso,
        kind: 'NEAR_EXPIRY',
      });
    }

    availableByProduct.set(
      batch.productId,
      (availableByProduct.get(batch.productId) ?? 0) + batch.qtyAvailable,
    );
  }

  const lowStock: LowStockAlert[] = [];
  for (const product of params.products) {
    const qty = availableByProduct.get(product.id) ?? 0;
    if (qty <= product.reorderLevel) {
      lowStock.push({
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        availableUnexpiredQty: qty,
        reorderLevel: product.reorderLevel,
        shortfall: Math.max(0, product.reorderLevel - qty),
      });
    }
  }

  expiry.sort((left, right) => left.expiryDateIso.localeCompare(right.expiryDateIso));
  lowStock.sort((left, right) => right.shortfall - left.shortfall);

  return { lowStock, expiry };
};
