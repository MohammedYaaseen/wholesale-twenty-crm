const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const { createSimpleDeckServer } = require('./server');

test('SimpleDeck standalone LAN server runs full wholesale workflow end-to-end', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'simpledeck-e2e-'));
  const instance = createSimpleDeckServer({ dataDir: tmpDir, port: 0, host: '127.0.0.1' });
  await instance.start();
  const { port } = instance.server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const health = await (await fetch(`${base}/healthz`)).json();
    assert.equal(health.ok, true);
    assert.equal(health.app, 'SimpleDeck');

    const uiHtml = await (await fetch(`${base}/`)).text();
    assert.ok(uiHtml.includes('SimpleDeck'));

    const boot = await (await fetch(`${base}/api/bootstrap`)).json();
    const buyer = boot.parties.find((p) => p.partyType === 'RETAILER');
    const supplier = boot.parties.find((p) => p.partyType === 'SUPPLIER');
    const rice = boot.products.find((p) => p.sku === 'RICE-5KG');
    assert.ok(buyer && supplier && rice);

    // 1. Post GST invoice with partial UPI payment (auto Gold tier + FEFO batch deduction)
    const invRes = await fetch(`${base}/api/invoices/post`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        counterId: 'C1',
        buyerId: buyer.id,
        lines: [{ productId: rice.id, unitCode: 'BAG', qty: 10 }],
        payments: [{ mode: 'UPI', amount: 2000 }],
      }),
    });
    assert.equal(invRes.status, 201);
    const { invoice, whatsappUrl } = await invRes.json();
    assert.equal(invoice.lines[0].priceSource, 'TIER_SLAB');
    assert.equal(invoice.gstTotals.taxableTotal, 4150);
    assert.ok(invoice.gstTotals.grandTotal > 4150);
    assert.ok(whatsappUrl.startsWith('https://wa.me/91'));

    // 2. Verify A4 and 80mm PDF bytes
    const a4Buf = Buffer.from(await (await fetch(`${base}/api/invoices/${invoice.id}/pdf?format=A4`)).arrayBuffer());
    assert.equal(a4Buf.subarray(0, 5).toString('ascii'), '%PDF-');

    const thermalBuf = Buffer.from(await (await fetch(`${base}/api/invoices/${invoice.id}/pdf?format=THERMAL_80MM`)).arrayBuffer());
    assert.equal(thermalBuf.subarray(0, 5).toString('ascii'), '%PDF-');

    // 3. Record payment receipt and verify FIFO allocation updates balance
    const payRes = await fetch(`${base}/api/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ partyId: buyer.id, mode: 'CASH', amount: invoice.balanceDue }),
    });
    assert.equal(payRes.status, 201);
    const payData = await payRes.json();
    assert.equal(payData.balance, 0);

    // 4. Verify ledger PDF & GSTR-1 HSN CSV
    const ledgerPdf = Buffer.from(await (await fetch(`${base}/api/parties/${buyer.id}/ledger-pdf`)).arrayBuffer());
    assert.equal(ledgerPdf.subarray(0, 5).toString('ascii'), '%PDF-');

    const hsnCsv = await (await fetch(`${base}/api/reports/gstr1?type=hsn`)).text();
    assert.ok(hsnCsv.includes('1006'));

    // 5. Create Purchase Order & receive GRN into stock batches
    const poRes = await fetch(`${base}/api/purchase-orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        supplierId: supplier.id,
        lines: [{ productId: rice.id, orderedQty: 20 }],
      }),
    });
    assert.equal(poRes.status, 201);
    const po = await poRes.json();

    const grnRes = await fetch(`${base}/api/purchase-orders/${po.id}/grn`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [{ poLineId: po.lines[0].id, batchNumber: 'BR-GRN-1', receivedQty: 20 }],
        freightAndHandlingCost: 200,
      }),
    });
    assert.equal(grnRes.status, 200);
    const { po: updatedPo } = await grnRes.json();
    assert.equal(updatedPo.status, 'RECEIVED');

    // 6. Verify backup export JSON
    const backup = await (await fetch(`${base}/api/backup`)).json();
    assert.equal(backup.invoices.length, 1);
    assert.equal(backup.purchaseOrders.length, 1);
  } finally {
    await instance.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
