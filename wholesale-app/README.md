# SimpleDeck — Wholesale CRM App

Proprietary **Twenty SDK** application for Indian wholesale shops running on Windows across multiple LAN counters.

Built strictly against Twenty's **Application Interfaces** under the Twenty Application Exception (AGPLv3 Section 7 — see root [LICENSE](../LICENSE)). Core Twenty packages remain unmodified.

## Structure

- `src/application-config.ts` — Twenty app manifest (`SimpleDeck`)
- `src/constants/` — Stable UUID registry & select option values
- `src/objects/` — Custom objects (`ShopProfile`, `InvoiceSeries`, `Product`, `UnitConversion`, `PriceTier`, `PriceListRule`, `Warehouse`, `StockBatch`, `StockMovement`, `PurchaseOrder`, `PurchaseOrderLine`, `GoodsReceipt`, `SalesInvoice`, `SalesInvoiceLine`, `CreditNote`, `LedgerEntry`, `PaymentReceipt`, `GeneratedDocument`, `WhatsAppLog`)
- `src/fields/` — Relations & standard `Company` fields (GSTIN, state code, credit limit/days, tier code, WhatsApp phone)
- `src/roles/` — App default role + `Cashier`, `Manager`, `Warehouse` roles
- `src/views/` & `src/navigation-menu-items/` — Sidebar shortcuts and table views
- `src/domain/` — Pure TypeScript business engines (GST & GSTIN, Indian amount-in-words, unit/tier pricing, FIFO/FEFO batch allocation, retailer credit ledger/aging, WhatsApp click-to-chat builder)

## Quick Checks

```bash
cd wholesale-app
npm install
npm run typecheck
npm run test:unit
```
