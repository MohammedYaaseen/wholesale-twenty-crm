import { describe, expect, it } from 'vitest';

import { planCounterInvoicePost } from 'src/domain/invoice-poster';

describe('invoice-poster', () => {
  it('plans an atomic counter post across pricing, FEFO batches, GST, ledger, and WhatsApp', () => {
    const plan = planCounterInvoicePost({
      shopName: 'Sri Lakshmi Traders',
      shopStateCode: '33',
      shopUpiVpa: 'srilakshmi@upi',
      seriesPrefix: 'SD/26-27/',
      seriesNextNumber: 7,
      invoiceDateIso: '2026-12-23',
      buyerId: 'ret-1',
      buyerName: 'Balaji Mart',
      buyerStateCode: '33',
      buyerTierCode: 'GOLD',
      buyerWhatsAppPhone: '9876543210',
      buyerCurrentBalance: 1000,
      buyerCreditLimit: 25000,
      buyerOpenInvoices: [],
      lines: [
        {
          productId: 'p1',
          productName: 'Rice Pack',
          hsnCode: '1006',
          qty: 2,
          unitCode: 'BOX',
          baseUnitCode: 'PCS',
          defaultBaseWholesaleRate: 100,
          gstRatePercent: 5,
          conversions: [{ unitCode: 'BOX', multiplierToBase: 10 }],
          pricingRules: [
            { id: 'gold-20', tierCode: 'GOLD', minQty: 20, unitRate: 90, priority: 10, isActive: true },
          ],
          batches: [
            { id: 'b1', batchNumber: 'B1', qtyAvailable: 12, receivedAtIso: '2026-01-01', expiryDateIso: '2027-02-01' },
            { id: 'b2', batchNumber: 'B2', qtyAvailable: 30, receivedAtIso: '2026-02-01', expiryDateIso: '2027-08-01' },
          ],
        },
      ],
      payments: [{ mode: 'UPI', amount: 1000 }],
    });

    expect(plan.invoiceNumber).toBe('SD/26-27/00007');
    expect(plan.nextSeriesNumber).toBe(8);
    expect(plan.lines[0].priceSource).toBe('TIER_SLAB');
    expect(plan.lines[0].unitRate).toBe(900); // 90/pc * 10 pcs/box
    expect(plan.gstTotals.taxableTotal).toBe(1800);
    expect(plan.gstTotals.grandTotal).toBe(1890); // 1800 + 5% GST
    expect(plan.paidAmount).toBe(1000);
    expect(plan.balanceDue).toBe(890);
    expect(plan.paymentStatus).toBe('PARTIAL');
    expect(plan.stockMovements).toEqual([
      { batchId: 'b1', batchNumber: 'B1', movementType: 'OUT_SALE', qtyDelta: -12, referenceNumber: 'SD/26-27/00007' },
      { batchId: 'b2', batchNumber: 'B2', movementType: 'OUT_SALE', qtyDelta: -8, referenceNumber: 'SD/26-27/00007' },
    ]);
    expect(plan.ledgerEntries).toHaveLength(2);
    expect(plan.whatsappUrl).toContain('https://wa.me/919876543210?text=');
  });

  it('blocks posting when credit limit is exceeded without manager override', () => {
    expect(() =>
      planCounterInvoicePost({
        shopName: 'Sri Lakshmi Traders',
        shopStateCode: '33',
        seriesPrefix: 'SD/26-27/',
        seriesNextNumber: 1,
        invoiceDateIso: '2026-12-23',
        buyerId: 'ret-1',
        buyerName: 'Risky Mart',
        buyerStateCode: '33',
        buyerCurrentBalance: 19000,
        buyerCreditLimit: 20000,
        buyerOpenInvoices: [],
        lines: [
          {
            productId: 'p1',
            productName: 'Oil Tin',
            hsnCode: '1512',
            qty: 2,
            unitCode: 'PCS',
            baseUnitCode: 'PCS',
            defaultBaseWholesaleRate: 1000,
            gstRatePercent: 5,
            batches: [{ id: 'b1', batchNumber: 'B1', qtyAvailable: 5, receivedAtIso: '2026-01-01' }],
          },
        ],
        payments: [],
      }),
    ).toThrow(/manager override/);
  });
});
