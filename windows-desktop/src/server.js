const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { LocalDatabase, uid, todayIso } = require('./db');
const engines = require('./engines.cjs');

const getLanUrls = (port) => {
  const urls = [];
  const interfaces = os.networkInterfaces();
  for (const list of Object.values(interfaces)) {
    for (const iface of list ?? []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        urls.push(`http://${iface.address}:${port}`);
      }
    }
  }
  return urls;
};

const sendJson = (res, status, payload) => {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(body);
};

const sendBytes = (res, status, bytes, contentType, filename) => {
  const headers = {
    'Content-Type': contentType,
    'Content-Length': bytes.length,
    'Access-Control-Allow-Origin': '*',
  };
  if (filename) {
    headers['Content-Disposition'] = `inline; filename="${filename}"`;
  }
  res.writeHead(status, headers);
  res.end(bytes);
};

const readJsonBody = async (req) => {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 15 * 1024 * 1024) {
      throw new Error('Request payload too large');
    }
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
};

const getPartyOpenInvoices = (data, partyId) =>
  data.invoices
    .filter((inv) => inv.buyerId === partyId && inv.status === 'POSTED' && inv.balanceDue > 0)
    .map((inv) => ({
      id: inv.id,
      invoiceNumber: inv.invoiceNumber,
      dueDateIso: inv.dueDate || inv.invoiceDate,
      balanceDue: inv.balanceDue,
    }));

const recomputePartyBalance = (data, partyId) => {
  const entries = data.ledgerEntries.filter((entry) => entry.partyId === partyId);
  const party = data.parties.find((p) => p.id === partyId);
  if (!party) return 0;
  const isSupplierOnly = party.partyType === 'SUPPLIER';
  const totalDr = entries.reduce((sum, e) => sum + (e.debitAmount || 0), 0);
  const totalCr = entries.reduce((sum, e) => sum + (e.creditAmount || 0), 0);
  const balance = engines.roundCurrency(isSupplierOnly ? totalCr - totalDr : totalDr - totalCr);
  party.currentBalance = balance;
  return balance;
};

const addDaysIso = (dateIso, days) => {
  const d = new Date(`${dateIso.slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + Number(days || 0));
  return d.toISOString().slice(0, 10);
};

const createSimpleDeckServer = ({ dataDir, port = 3000, host = '0.0.0.0' }) => {
  const db = new LocalDatabase(dataDir);
  const uiPath = path.join(__dirname, 'public', 'index.html');

  const getBootstrapPayload = () => {
    const today = todayIso();
    const d = db.data;
    const alerts = engines.computeInventoryAlerts({
      products: d.products.map((p) => ({ id: p.id, name: p.name, sku: p.sku, reorderLevel: p.reorderLevel || 0 })),
      batches: d.batches.map((b) => ({
        id: b.id,
        productId: b.productId,
        batchNumber: b.batchNumber,
        qtyAvailable: b.qtyAvailable,
        receivedAtIso: b.receivedAtIso,
        expiryDateIso: b.expiryDateIso,
      })),
      asOfDateIso: today,
      nearExpiryThresholdDays: d.shop.nearExpiryDays || 30,
    });
    const todayInvoices = d.invoices.filter((inv) => inv.status === 'POSTED' && inv.invoiceDate === today);
    const todayPayments = d.payments.filter((pay) => pay.paidAt.slice(0, 10) === today);
    const dayEnd = engines.computeDayEndSummary(todayInvoices, todayPayments);
    const totalReceivables = engines.roundCurrency(
      d.parties
        .filter((p) => p.partyType !== 'SUPPLIER' && p.currentBalance > 0)
        .reduce((sum, p) => sum + p.currentBalance, 0),
    );

    return {
      shop: d.shop,
      invoiceSeries: d.invoiceSeries,
      priceTiers: d.priceTiers,
      warehouses: d.warehouses,
      parties: d.parties,
      products: d.products,
      batches: d.batches,
      movements: d.movements.slice(-200).reverse(),
      purchaseOrders: [...d.purchaseOrders].reverse(),
      goodsReceipts: [...d.goodsReceipts].reverse(),
      invoices: [...d.invoices].reverse(),
      creditNotes: [...d.creditNotes].reverse(),
      payments: [...d.payments].reverse(),
      whatsappLogs: [...d.whatsappLogs].reverse(),
      alerts,
      dayEnd,
      totalReceivables,
      lanUrls: getLanUrls(port),
      dataDir,
    };
  };

  const buildInvoicePdfInput = (inv) => {
    const d = db.data;
    const buyer = d.parties.find((p) => p.id === inv.buyerId) ?? {
      name: inv.buyerName,
      gstin: inv.buyerGstin || '',
      stateCode: inv.placeOfSupplyStateCode,
      address: '',
      phone: '',
    };
    return {
      shop: d.shop,
      buyer,
      invoiceNumber: inv.invoiceNumber,
      invoiceDate: inv.invoiceDate,
      dueDate: inv.dueDate,
      counterId: inv.counterId,
      placeOfSupplyStateCode: inv.placeOfSupplyStateCode,
      lines: inv.lines.map((l) => ({
        name: l.productName,
        batchNumber: l.batchAllocations?.map((b) => b.batchNumber).join(','),
        hsnCode: l.hsnCode,
        qty: l.qty,
        unitCode: l.unitCode,
        unitRate: l.unitRate,
        discountAmount: l.discountAmount,
        taxableValue: l.taxableValue,
        gstRatePercent: l.gstRatePercent,
        lineTotal: l.lineTotal,
      })),
      totals: inv.gstTotals,
      paidAmount: inv.paidAmount,
      balanceDue: inv.balanceDue,
    };
  };

  const server = http.createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url || '/', `http://localhost:${port}`);
      const method = (req.method || 'GET').toUpperCase();
      const pathname = reqUrl.pathname;

      if (method === 'OPTIONS') {
        res.writeHead(204, {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        });
        res.end();
        return;
      }

      if (method === 'GET' && pathname === '/healthz') {
        sendJson(res, 200, {
          ok: true,
          app: 'SimpleDeck',
          version: '0.1.0',
          lanUrls: getLanUrls(port),
        });
        return;
      }

      if (method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
        const html = fs.readFileSync(uiPath);
        sendBytes(res, 200, html, 'text/html; charset=utf-8');
        return;
      }

      if (method === 'GET' && pathname === '/api/bootstrap') {
        sendJson(res, 200, getBootstrapPayload());
        return;
      }

      if (method === 'POST' && pathname === '/api/shop') {
        const body = await readJsonBody(req);
        if (body.gstin && !engines.isValidGstin(body.gstin)) {
          sendJson(res, 400, { error: 'Invalid 15-character GSTIN (check digits failed).' });
          return;
        }
        const stateCode = body.gstin
          ? engines.extractStateCodeFromGstin(body.gstin) || body.stateCode
          : body.stateCode || db.data.shop.stateCode;
        db.data.shop = { ...db.data.shop, ...body, stateCode };
        if (body.invoicePrefix) {
          db.data.invoiceSeries.TAX_INVOICE.prefix = String(body.invoicePrefix);
        }
        db.save();
        sendJson(res, 200, { ok: true, shop: db.data.shop });
        return;
      }

      if (method === 'POST' && pathname === '/api/parties') {
        const body = await readJsonBody(req);
        if (!body.name?.trim()) {
          sendJson(res, 400, { error: 'Party name is required' });
          return;
        }
        if (body.gstin?.trim() && !engines.isValidGstin(body.gstin)) {
          sendJson(res, 400, { error: 'Invalid GSTIN checksum' });
          return;
        }
        const stateCode = body.gstin?.trim()
          ? engines.extractStateCodeFromGstin(body.gstin) || db.data.shop.stateCode
          : body.stateCode || db.data.shop.stateCode;
        const existing = body.id ? db.data.parties.find((p) => p.id === body.id) : null;
        if (existing) {
          Object.assign(existing, body, { stateCode });
          db.save();
          sendJson(res, 200, existing);
          return;
        }
        const party = {
          id: uid('party'),
          name: body.name.trim(),
          partyType: body.partyType || 'RETAILER',
          gstin: (body.gstin || '').trim().toUpperCase(),
          stateCode,
          address: (body.address || '').trim(),
          phone: (body.phone || '').trim(),
          whatsappPhone: (body.whatsappPhone || body.phone || '').trim(),
          priceTierCode: (body.priceTierCode || 'WALKIN').toUpperCase(),
          creditLimit: Number(body.creditLimit || 0),
          creditDays: Number(body.creditDays ?? 30),
          currentBalance: 0,
        };
        db.data.parties.push(party);
        const opening = Number(body.openingBalance || 0);
        if (opening > 0) {
          db.data.ledgerEntries.push({
            id: uid('le'),
            partyId: party.id,
            entryType: 'OPENING_BALANCE',
            particulars: 'Opening Balance',
            debitAmount: party.partyType === 'SUPPLIER' ? 0 : opening,
            creditAmount: party.partyType === 'SUPPLIER' ? opening : 0,
            entryDateIso: todayIso(),
            referenceNumber: 'OPENING',
          });
          recomputePartyBalance(db.data, party.id);
        }
        db.save();
        sendJson(res, 201, party);
        return;
      }

      if (method === 'DELETE' && pathname.startsWith('/api/parties/')) {
        const id = pathname.split('/')[3];
        db.data.parties = db.data.parties.filter((p) => p.id !== id);
        db.save();
        sendJson(res, 200, { ok: true });
        return;
      }

      if (method === 'POST' && pathname === '/api/products') {
        const body = await readJsonBody(req);
        if (!body.name?.trim()) {
          sendJson(res, 400, { error: 'Product name is required' });
          return;
        }
        const existing = body.id ? db.data.products.find((p) => p.id === body.id) : null;
        if (existing) {
          Object.assign(existing, {
            name: body.name.trim(),
            sku: (body.sku || existing.sku).trim().toUpperCase(),
            barcode: (body.barcode || existing.barcode).trim(),
            hsnCode: (body.hsnCode || '').trim(),
            gstRatePercent: Number(body.gstRatePercent ?? 18),
            cessPercent: Number(body.cessPercent ?? 0),
            mrp: Number(body.mrp ?? 0),
            baseUnit: (body.baseUnit || 'PCS').trim().toUpperCase(),
            defaultWholesaleRate: Number(body.defaultWholesaleRate ?? 0),
            minimumOrderQty: Number(body.minimumOrderQty ?? 1),
            reorderLevel: Number(body.reorderLevel ?? 10),
            trackExpiry: Boolean(body.trackExpiry),
            unitConversions: Array.isArray(body.unitConversions) ? body.unitConversions : existing.unitConversions,
            priceRules: Array.isArray(body.priceRules) ? body.priceRules : existing.priceRules,
          });
          db.save();
          sendJson(res, 200, existing);
          return;
        }

        let barcode = (body.barcode || '').trim();
        if (!barcode) {
          db.data.barcodeSeq = (db.data.barcodeSeq || 1004) + 1;
          barcode = engines.generateInternalEan13(db.data.barcodeSeq);
        }
        const product = {
          id: uid('prod'),
          name: body.name.trim(),
          sku: (body.sku || `SKU-${Date.now().toString().slice(-5)}`).trim().toUpperCase(),
          barcode,
          hsnCode: (body.hsnCode || '').trim(),
          gstRatePercent: Number(body.gstRatePercent ?? 18),
          cessPercent: Number(body.cessPercent ?? 0),
          mrp: Number(body.mrp ?? 0),
          baseUnit: (body.baseUnit || 'PCS').trim().toUpperCase(),
          defaultWholesaleRate: Number(body.defaultWholesaleRate ?? 0),
          minimumOrderQty: Number(body.minimumOrderQty ?? 1),
          reorderLevel: Number(body.reorderLevel ?? 10),
          trackExpiry: Boolean(body.trackExpiry),
          isActive: true,
          unitConversions: Array.isArray(body.unitConversions) ? body.unitConversions : [],
          priceRules: Array.isArray(body.priceRules) ? body.priceRules : [],
        };
        db.data.products.push(product);

        const openingQty = Number(body.openingQty || 0);
        if (openingQty > 0) {
          const whId = db.data.warehouses[0]?.id;
          const batch = {
            id: uid('batch'),
            productId: product.id,
            warehouseId: whId,
            batchNumber: (body.batchNumber || `OP-${todayIso().replace(/-/g, '')}`).trim(),
            mfgDateIso: todayIso(),
            expiryDateIso: body.expiryDateIso || undefined,
            purchaseRate: Number(body.purchaseRate || product.defaultWholesaleRate),
            landingCost: Number(body.purchaseRate || product.defaultWholesaleRate),
            qtyAvailable: openingQty,
            rackLocation: body.rackLocation || '',
            receivedAtIso: todayIso(),
          };
          db.data.batches.push(batch);
          db.data.movements.push({
            id: uid('mov'),
            batchId: batch.id,
            batchNumber: batch.batchNumber,
            productId: product.id,
            movementType: 'IN_GRN',
            qtyDelta: openingQty,
            referenceNumber: 'OPENING',
            movedAt: new Date().toISOString(),
          });
        }
        db.save();
        sendJson(res, 201, product);
        return;
      }

      if (method === 'DELETE' && pathname.startsWith('/api/products/')) {
        const id = pathname.split('/')[3];
        db.data.products = db.data.products.filter((p) => p.id !== id);
        db.save();
        sendJson(res, 200, { ok: true });
        return;
      }

      if (method === 'GET' && /^\/api\/products\/[^/]+\/label-zpl$/.test(pathname)) {
        const id = pathname.split('/')[3];
        const product = db.data.products.find((p) => p.id === id);
        if (!product) {
          sendJson(res, 404, { error: 'Product not found' });
          return;
        }
        const batch = db.data.batches.find((b) => b.productId === id && b.qtyAvailable > 0);
        const zpl = engines.buildZplBarcodeLabel({
          shopName: db.data.shop.tradeName || db.data.shop.legalName,
          productName: product.name,
          barcode: product.barcode,
          mrp: product.mrp || product.defaultWholesaleRate,
          batchNumber: batch?.batchNumber,
          expiryDate: batch?.expiryDateIso,
        });
        sendBytes(res, 200, Buffer.from(zpl, 'utf8'), 'text/plain; charset=utf-8', `${product.sku}.zpl`);
        return;
      }

      if (method === 'POST' && pathname === '/api/batches') {
        const body = await readJsonBody(req);
        const product = db.data.products.find((p) => p.id === body.productId);
        if (!product) {
          sendJson(res, 404, { error: 'Product not found' });
          return;
        }
        const qty = Number(body.qtyAvailable || 0);
        if (qty <= 0) {
          sendJson(res, 400, { error: 'Quantity must be positive' });
          return;
        }
        const batch = {
          id: uid('batch'),
          productId: product.id,
          warehouseId: body.warehouseId || db.data.warehouses[0]?.id,
          batchNumber: (body.batchNumber || `B-${Date.now().toString().slice(-5)}`).trim(),
          mfgDateIso: body.mfgDateIso || todayIso(),
          expiryDateIso: body.expiryDateIso || undefined,
          purchaseRate: Number(body.purchaseRate || product.defaultWholesaleRate),
          landingCost: Number(body.landingCost || body.purchaseRate || product.defaultWholesaleRate),
          qtyAvailable: qty,
          rackLocation: (body.rackLocation || '').trim(),
          receivedAtIso: todayIso(),
        };
        db.data.batches.push(batch);
        db.data.movements.push({
          id: uid('mov'),
          batchId: batch.id,
          batchNumber: batch.batchNumber,
          productId: product.id,
          movementType: 'IN_GRN',
          qtyDelta: qty,
          referenceNumber: body.referenceNumber || 'MANUAL-IN',
          movedAt: new Date().toISOString(),
        });
        db.save();
        sendJson(res, 201, batch);
        return;
      }

      if (method === 'POST' && pathname === '/api/batches/adjust') {
        const body = await readJsonBody(req);
        const batch = db.data.batches.find((b) => b.id === body.batchId);
        if (!batch) {
          sendJson(res, 404, { error: 'Batch not found' });
          return;
        }
        const delta = Number(body.qtyDelta || 0);
        if (delta === 0) {
          sendJson(res, 400, { error: 'Adjustment delta cannot be zero' });
          return;
        }
        if (batch.qtyAvailable + delta < 0 && !db.data.shop.allowNegativeStock) {
          sendJson(res, 400, { error: 'Insufficient stock in batch for negative adjustment' });
          return;
        }
        batch.qtyAvailable += delta;
        db.data.movements.push({
          id: uid('mov'),
          batchId: batch.id,
          batchNumber: batch.batchNumber,
          productId: batch.productId,
          movementType: delta < 0 ? (body.movementType || 'OUT_DAMAGE') : 'ADJUST',
          qtyDelta: delta,
          referenceNumber: body.note || 'ADJUST',
          movedAt: new Date().toISOString(),
        });
        db.save();
        sendJson(res, 200, batch);
        return;
      }

      if (method === 'POST' && pathname === '/api/purchase-orders') {
        const body = await readJsonBody(req);
        const supplier = db.data.parties.find((p) => p.id === body.supplierId);
        if (!supplier) {
          sendJson(res, 400, { error: 'Select a valid supplier' });
          return;
        }
        if (!Array.isArray(body.lines) || body.lines.length === 0) {
          sendJson(res, 400, { error: 'Add at least one PO item' });
          return;
        }
        const series = db.data.invoiceSeries.PURCHASE_ORDER;
        const poNumber = engines.formatInvoiceNumber(series.prefix, series.nextNumber, series.padLength);
        const poLines = body.lines.map((line) => {
          const product = db.data.products.find((p) => p.id === line.productId);
          if (!product) throw new Error(`Unknown product ${line.productId}`);
          const unitCode = (line.unitCode || product.baseUnit).toUpperCase();
          const baseQty = engines.convertToBaseQty(
            Number(line.orderedQty),
            unitCode,
            product.baseUnit,
            product.unitConversions || [],
          );
          const multiplier = Number(line.orderedQty) > 0 ? baseQty / Number(line.orderedQty) : 1;
          return {
            id: uid('pol'),
            productId: product.id,
            productName: product.name,
            hsnCode: product.hsnCode,
            orderedQty: Number(line.orderedQty),
            receivedQty: 0,
            unitCode,
            multiplierToBase: multiplier,
            unitRate: Number(line.unitRate ?? product.defaultWholesaleRate * multiplier),
            gstRatePercent: Number(product.gstRatePercent || 0),
          };
        });
        const totals = engines.calculateGstInvoice(
          poLines.map((l) => ({
            hsnCode: l.hsnCode,
            qty: l.orderedQty,
            unitRate: l.unitRate,
            gstRatePercent: l.gstRatePercent,
          })),
          db.data.shop.stateCode,
          supplier.stateCode || db.data.shop.stateCode,
        );
        const po = {
          id: uid('po'),
          poNumber,
          supplierId: supplier.id,
          supplierName: supplier.name,
          status: 'ISSUED',
          orderDate: todayIso(),
          expectedDate: body.expectedDate || addDaysIso(todayIso(), 7),
          lines: poLines.map((l, idx) => ({ ...l, lineTotal: totals.lines[idx].lineTotal })),
          gstTotals: totals,
          notes: body.notes || '',
        };
        series.nextNumber += 1;
        db.data.purchaseOrders.push(po);
        db.save();
        sendJson(res, 201, po);
        return;
      }

      if (method === 'POST' && /^\/api\/purchase-orders\/[^/]+\/grn$/.test(pathname)) {
        const poId = pathname.split('/')[3];
        const po = db.data.purchaseOrders.find((p) => p.id === poId);
        if (!po) {
          sendJson(res, 404, { error: 'Purchase order not found' });
          return;
        }
        const body = await readJsonBody(req);
        const plan = engines.planGoodsReceipt({
          poLines: po.lines,
          currentPoStatus: po.status,
          items: body.items || [],
          freightAndHandlingCost: Number(body.freightAndHandlingCost || 0),
        });
        const grnNumber = `GRN-${Date.now().toString().slice(-6)}`;
        for (const bp of plan.batchesToUpsert) {
          const existingBatch = db.data.batches.find(
            (b) => b.productId === bp.productId && b.batchNumber === bp.batchNumber,
          );
          if (existingBatch) {
            existingBatch.qtyAvailable += bp.baseQtyAdded;
            existingBatch.landingCost = bp.landingCostPerBase;
          } else {
            const batch = {
              id: uid('batch'),
              productId: bp.productId,
              warehouseId: db.data.warehouses[0]?.id,
              batchNumber: bp.batchNumber,
              mfgDateIso: bp.mfgDateIso || todayIso(),
              expiryDateIso: bp.expiryDateIso || undefined,
              purchaseRate: bp.purchaseRatePerBase,
              landingCost: bp.landingCostPerBase,
              qtyAvailable: bp.baseQtyAdded,
              rackLocation: bp.rackLocation || '',
              receivedAtIso: todayIso(),
            };
            db.data.batches.push(batch);
            db.data.movements.push({
              id: uid('mov'),
              batchId: batch.id,
              batchNumber: batch.batchNumber,
              productId: batch.productId,
              movementType: 'IN_GRN',
              qtyDelta: bp.baseQtyAdded,
              referenceNumber: grnNumber,
              movedAt: new Date().toISOString(),
            });
          }
        }
        for (const upd of plan.poLineUpdates) {
          const line = po.lines.find((l) => l.id === upd.poLineId);
          if (line) line.receivedQty = upd.newReceivedQty;
        }
        po.status = plan.nextPoStatus;
        const grn = {
          id: uid('grn'),
          grnNumber,
          poId: po.id,
          poNumber: po.poNumber,
          supplierId: po.supplierId,
          supplierInvoiceNumber: body.supplierInvoiceNumber || '',
          receivedDate: todayIso(),
          totalBillAmount: plan.totalBillAmount,
          freightAllocated: plan.freightAllocated,
          totalBaseUnitsReceived: plan.totalBaseUnitsReceived,
        };
        db.data.goodsReceipts.push(grn);
        db.data.ledgerEntries.push({
          id: uid('le'),
          partyId: po.supplierId,
          entryType: 'SUPPLIER_BILL',
          particulars: `GRN ${grnNumber} (${po.poNumber})`,
          debitAmount: 0,
          creditAmount: plan.totalBillAmount,
          entryDateIso: todayIso(),
          referenceNumber: grnNumber,
        });
        recomputePartyBalance(db.data, po.supplierId);
        db.save();
        sendJson(res, 200, { grn, po });
        return;
      }

      if (method === 'POST' && pathname === '/api/invoices/post') {
        const body = await readJsonBody(req);
        const buyer = db.data.parties.find((p) => p.id === body.buyerId);
        if (!buyer) {
          sendJson(res, 400, { error: 'Please select a retailer.' });
          return;
        }
        const rawLines = body.lines || [];
        if (rawLines.length === 0) {
          sendJson(res, 400, { error: 'Invoice has no items.' });
          return;
        }
        const invoiceDateIso = body.invoiceDateIso || todayIso();
        const series = db.data.invoiceSeries.TAX_INVOICE;
        const posterLines = rawLines.map((line) => {
          const product = db.data.products.find((p) => p.id === line.productId);
          if (!product) throw new Error(`Unknown product: ${line.productId}`);
          const productBatches = db.data.batches
            .filter((b) => b.productId === product.id)
            .map((b) => ({
              id: b.id,
              batchNumber: b.batchNumber,
              qtyAvailable: b.qtyAvailable,
              receivedAtIso: b.receivedAtIso,
              expiryDateIso: b.expiryDateIso,
            }));
          return {
            productId: product.id,
            productName: product.name,
            hsnCode: product.hsnCode,
            qty: Number(line.qty),
            unitCode: (line.unitCode || product.baseUnit).toUpperCase(),
            baseUnitCode: product.baseUnit,
            defaultBaseWholesaleRate:
              line.overrideBaseRate !== undefined
                ? Number(line.overrideBaseRate)
                : Number(product.defaultWholesaleRate),
            gstRatePercent: Number(product.gstRatePercent || 0),
            cessPercent: Number(product.cessPercent || 0),
            overrideDiscountPercent:
              line.overrideDiscountPercent !== undefined
                ? Number(line.overrideDiscountPercent)
                : undefined,
            preferredBatchId: line.preferredBatchId || undefined,
            conversions: product.unitConversions || [],
            pricingRules: product.priceRules || [],
            batches: productBatches,
          };
        });

        const payments = (body.payments || [])
          .filter((p) => Number(p.amount) > 0)
          .map((p) => ({ mode: p.mode, amount: Number(p.amount), referenceUtr: p.referenceUtr || '' }));

        const plan = engines.planCounterInvoicePost({
          shopName: db.data.shop.tradeName || db.data.shop.legalName,
          shopStateCode: db.data.shop.stateCode,
          shopUpiVpa: db.data.shop.upiVpa || undefined,
          seriesPrefix: series.prefix,
          seriesNextNumber: series.nextNumber,
          seriesPadLength: series.padLength,
          invoiceDateIso,
          buyerId: buyer.id,
          buyerName: buyer.name,
          buyerStateCode: buyer.stateCode || db.data.shop.stateCode,
          buyerTierCode: buyer.priceTierCode,
          buyerWhatsAppPhone: buyer.whatsappPhone || buyer.phone || undefined,
          buyerCurrentBalance: buyer.currentBalance || 0,
          buyerCreditLimit: buyer.creditLimit || 0,
          buyerOpenInvoices: getPartyOpenInvoices(db.data, buyer.id),
          managerOverrideApproved: Boolean(body.managerOverrideApproved),
          allowNegativeStock: Boolean(db.data.shop.allowNegativeStock),
          batchStrategy: db.data.shop.batchStrategy || 'FEFO',
          lines: posterLines,
          payments,
        });

        // Apply atomic state updates
        series.nextNumber = plan.nextSeriesNumber;
        for (const mov of plan.stockMovements) {
          const batch = db.data.batches.find((b) => b.id === mov.batchId);
          if (batch) batch.qtyAvailable += mov.qtyDelta;
          db.data.movements.push({
            id: uid('mov'),
            batchId: mov.batchId,
            batchNumber: mov.batchNumber,
            productId: batch?.productId,
            movementType: 'OUT_SALE',
            qtyDelta: mov.qtyDelta,
            referenceNumber: plan.invoiceNumber,
            movedAt: new Date().toISOString(),
          });
        }

        const dueDate = addDaysIso(invoiceDateIso, buyer.creditDays || 30);
        const invoiceRecord = {
          id: uid('inv'),
          invoiceNumber: plan.invoiceNumber,
          status: 'POSTED',
          invoiceDate: invoiceDateIso,
          dueDate,
          counterId: (body.counterId || 'C1').toUpperCase(),
          buyerId: buyer.id,
          buyerName: buyer.name,
          buyerGstin: buyer.gstin || '',
          placeOfSupplyStateCode: buyer.stateCode || db.data.shop.stateCode,
          lines: plan.lines.map((line, idx) => ({
            ...line,
            hsnCode: posterLines[idx].hsnCode,
            gstRatePercent: posterLines[idx].gstRatePercent,
            discountAmount: plan.gstTotals.lines[idx].discountAmount,
            taxableValue: plan.gstTotals.lines[idx].taxableValue,
            lineTotal: plan.gstTotals.lines[idx].lineTotal,
          })),
          gstTotals: plan.gstTotals,
          paidAmount: plan.paidAmount,
          balanceDue: plan.balanceDue,
          paymentStatus: plan.paymentStatus,
          whatsappUrl: plan.whatsappUrl,
        };
        db.data.invoices.push(invoiceRecord);

        db.data.ledgerEntries.push({
          id: uid('le'),
          partyId: buyer.id,
          entryType: 'DEBIT_INVOICE',
          particulars: `Sales Invoice ${plan.invoiceNumber}`,
          debitAmount: plan.gstTotals.grandTotal,
          creditAmount: 0,
          entryDateIso: invoiceDateIso,
          dueDateIso: dueDate,
          referenceNumber: plan.invoiceNumber,
        });

        for (const pay of payments) {
          const rec = {
            id: uid('pay'),
            receiptNumber: `RCP-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 90 + 10)}`,
            partyId: buyer.id,
            partyName: buyer.name,
            invoiceId: invoiceRecord.id,
            counterId: invoiceRecord.counterId,
            mode: pay.mode,
            amount: pay.amount,
            referenceUtr: pay.referenceUtr || '',
            paidAt: new Date().toISOString(),
          };
          db.data.payments.push(rec);
          db.data.ledgerEntries.push({
            id: uid('le'),
            partyId: buyer.id,
            entryType: 'CREDIT_PAYMENT',
            particulars: `Receipt ${rec.receiptNumber} (${pay.mode})`,
            debitAmount: 0,
            creditAmount: pay.amount,
            entryDateIso: invoiceDateIso,
            referenceNumber: rec.receiptNumber,
          });
        }
        recomputePartyBalance(db.data, buyer.id);
        db.save();
        sendJson(res, 201, { invoice: invoiceRecord, whatsappUrl: plan.whatsappUrl });
        return;
      }

      if (method === 'GET' && /^\/api\/invoices\/[^/]+\/pdf$/.test(pathname)) {
        const id = pathname.split('/')[3];
        const inv = db.data.invoices.find((i) => i.id === id);
        if (!inv) {
          sendJson(res, 404, { error: 'Invoice not found' });
          return;
        }
        const format = (reqUrl.searchParams.get('format') || 'A4').toUpperCase();
        const input = buildInvoicePdfInput(inv);
        const bytes =
          format === 'THERMAL_80MM'
            ? await engines.generateThermal80mmPdf(input)
            : await engines.generateGstInvoiceA4Pdf(input);
        if (reqUrl.searchParams.get('base64') === '1') {
          sendJson(res, 200, {
            filename: `${inv.invoiceNumber.replace(/[^A-Za-z0-9-_]/g, '_')}_${format}.pdf`,
            pdfBase64: Buffer.from(bytes).toString('base64'),
          });
          return;
        }
        sendBytes(
          res,
          200,
          Buffer.from(bytes),
          'application/pdf',
          `${inv.invoiceNumber.replace(/[^A-Za-z0-9-_]/g, '_')}_${format}.pdf`,
        );
        return;
      }

      if (method === 'GET' && /^\/api\/purchase-orders\/[^/]+\/pdf$/.test(pathname)) {
        const id = pathname.split('/')[3];
        const po = db.data.purchaseOrders.find((p) => p.id === id);
        if (!po) {
          sendJson(res, 404, { error: 'PO not found' });
          return;
        }
        const supplier = db.data.parties.find((p) => p.id === po.supplierId) ?? {
          name: po.supplierName,
          stateCode: db.data.shop.stateCode,
        };
        const bytes = await engines.generatePurchaseOrderPdf({
          shop: db.data.shop,
          supplier,
          poNumber: po.poNumber,
          orderDate: po.orderDate,
          expectedDate: po.expectedDate,
          lines: po.lines,
          taxableTotal: po.gstTotals.taxableTotal,
          taxTotal: engines.roundCurrency(
            po.gstTotals.cgstTotal + po.gstTotals.sgstTotal + po.gstTotals.igstTotal + po.gstTotals.cessTotal,
          ),
          grandTotal: po.gstTotals.grandTotal,
          notes: po.notes,
        });
        sendBytes(res, 200, Buffer.from(bytes), 'application/pdf', `${po.poNumber.replace(/[^A-Za-z0-9-_]/g, '_')}.pdf`);
        return;
      }

      if (method === 'GET' && /^\/api\/parties\/[^/]+\/ledger$/.test(pathname)) {
        const id = pathname.split('/')[3];
        const party = db.data.parties.find((p) => p.id === id);
        if (!party) {
          sendJson(res, 404, { error: 'Party not found' });
          return;
        }
        const rawEntries = db.data.ledgerEntries.filter((e) => e.partyId === id);
        const withBal = engines.computeRunningBalances(rawEntries, 0).map((row) => ({
          ...row,
          particulars: rawEntries.find((e) => e.id === row.id)?.particulars || row.entryType,
          refNo: rawEntries.find((e) => e.id === row.id)?.referenceNumber || '',
        }));
        const aging = engines.computeAgingBuckets(getPartyOpenInvoices(db.data, id), todayIso());
        sendJson(res, 200, { party, entries: withBal, aging });
        return;
      }

      if (method === 'GET' && /^\/api\/parties\/[^/]+\/ledger-pdf$/.test(pathname)) {
        const id = pathname.split('/')[3];
        const party = db.data.parties.find((p) => p.id === id);
        if (!party) {
          sendJson(res, 404, { error: 'Party not found' });
          return;
        }
        const rawEntries = db.data.ledgerEntries.filter((e) => e.partyId === id);
        const withBal = engines.computeRunningBalances(rawEntries, 0).map((row) => ({
          ...row,
          particulars: rawEntries.find((e) => e.id === row.id)?.particulars || row.entryType,
          refNo: rawEntries.find((e) => e.id === row.id)?.referenceNumber || '',
        }));
        const aging = engines.computeAgingBuckets(getPartyOpenInvoices(db.data, id), todayIso());
        const bytes = await engines.generateLedgerStatementPdf({
          shop: db.data.shop,
          party,
          periodLabel: `As of ${todayIso()}`,
          openingBalance: 0,
          entries: withBal,
          closingBalance: party.currentBalance,
          aging,
        });
        sendBytes(res, 200, Buffer.from(bytes), 'application/pdf', `Ledger_${party.name.replace(/[^A-Za-z0-9-_]/g, '_')}.pdf`);
        return;
      }

      if (method === 'POST' && pathname === '/api/payments') {
        const body = await readJsonBody(req);
        const party = db.data.parties.find((p) => p.id === body.partyId);
        if (!party) {
          sendJson(res, 400, { error: 'Select a valid party' });
          return;
        }
        const amount = Number(body.amount || 0);
        if (amount <= 0) {
          sendJson(res, 400, { error: 'Amount must be positive' });
          return;
        }
        const receiptNumber = `RCP-${Date.now().toString().slice(-6)}`;
        const open = getPartyOpenInvoices(db.data, party.id);
        const alloc = party.partyType === 'SUPPLIER' ? { allocations: [], unallocatedAmount: amount } : engines.allocatePaymentFifo(open, amount);
        for (const item of alloc.allocations) {
          const inv = db.data.invoices.find((i) => i.id === item.invoiceId);
          if (inv) {
            inv.paidAmount = engines.roundCurrency(inv.paidAmount + item.allocatedAmount);
            inv.balanceDue = item.remainingBalance;
            inv.paymentStatus = inv.balanceDue === 0 ? 'PAID' : 'PARTIAL';
          }
        }
        const payment = {
          id: uid('pay'),
          receiptNumber,
          partyId: party.id,
          partyName: party.name,
          counterId: (body.counterId || 'C1').toUpperCase(),
          mode: body.mode || 'CASH',
          amount,
          referenceUtr: body.referenceUtr || '',
          paidAt: new Date().toISOString(),
        };
        db.data.payments.push(payment);
        db.data.ledgerEntries.push({
          id: uid('le'),
          partyId: party.id,
          entryType: party.partyType === 'SUPPLIER' ? 'SUPPLIER_PAYMENT' : 'CREDIT_PAYMENT',
          particulars: `Receipt ${receiptNumber} (${payment.mode})`,
          debitAmount: party.partyType === 'SUPPLIER' ? amount : 0,
          creditAmount: party.partyType === 'SUPPLIER' ? 0 : amount,
          entryDateIso: todayIso(),
          referenceNumber: receiptNumber,
        });
        recomputePartyBalance(db.data, party.id);
        db.save();
        sendJson(res, 201, { payment, allocations: alloc.allocations, balance: party.currentBalance });
        return;
      }

      if (method === 'POST' && pathname === '/api/credit-notes') {
        const body = await readJsonBody(req);
        const inv = db.data.invoices.find((i) => i.id === body.invoiceId);
        if (!inv) {
          sendJson(res, 404, { error: 'Invoice not found' });
          return;
        }
        const amount = Number(body.amount || 0);
        if (amount <= 0) {
          sendJson(res, 400, { error: 'Credit note amount must be positive' });
          return;
        }
        const series = db.data.invoiceSeries.CREDIT_NOTE;
        const creditNoteNumber = engines.formatInvoiceNumber(series.prefix, series.nextNumber, series.padLength);
        series.nextNumber += 1;
        const cn = {
          id: uid('cn'),
          creditNoteNumber,
          originalInvoiceNumber: inv.invoiceNumber,
          buyerId: inv.buyerId,
          buyerGstin: inv.buyerGstin || '',
          placeOfSupplyStateCode: inv.placeOfSupplyStateCode,
          issuedDate: todayIso(),
          taxableTotal: engines.roundCurrency(amount / (1 + Number(body.gstRatePercent || 0) / 100)),
          gstRatePercent: Number(body.gstRatePercent || 0),
          grandTotal: amount,
          reason: body.reason || 'Sales return',
        };
        db.data.creditNotes.push(cn);
        db.data.ledgerEntries.push({
          id: uid('le'),
          partyId: inv.buyerId,
          entryType: 'CREDIT_NOTE',
          particulars: `Credit Note ${creditNoteNumber}`,
          debitAmount: 0,
          creditAmount: amount,
          entryDateIso: todayIso(),
          referenceNumber: creditNoteNumber,
        });
        recomputePartyBalance(db.data, inv.buyerId);
        db.save();
        sendJson(res, 201, cn);
        return;
      }

      if (method === 'GET' && pathname === '/api/reports/gstr1') {
        const type = (reqUrl.searchParams.get('type') || 'b2b').toLowerCase();
        const records = db.data.invoices
          .filter((inv) => inv.status === 'POSTED')
          .map((inv) => ({
            invoiceNumber: inv.invoiceNumber,
            invoiceDate: inv.invoiceDate,
            buyerName: inv.buyerName,
            buyerGstin: inv.buyerGstin,
            placeOfSupplyStateCode: inv.placeOfSupplyStateCode,
            isInterState: inv.gstTotals.isInterState,
            taxableTotal: inv.gstTotals.taxableTotal,
            cgstTotal: inv.gstTotals.cgstTotal,
            sgstTotal: inv.gstTotals.sgstTotal,
            igstTotal: inv.gstTotals.igstTotal,
            cessTotal: inv.gstTotals.cessTotal,
            grandTotal: inv.gstTotals.grandTotal,
            hsnRows: inv.gstTotals.hsnSummary,
          }));
        let csv = '';
        if (type === 'b2cs') csv = engines.buildGstr1B2csCsv(records);
        else if (type === 'hsn') csv = engines.buildGstr1HsnCsv(records);
        else if (type === 'cdnr') csv = engines.buildGstr1CdnrCsv(db.data.creditNotes);
        else csv = engines.buildGstr1B2bCsv(records);
        sendBytes(res, 200, Buffer.from(csv, 'utf8'), 'text/csv; charset=utf-8', `GSTR1_${type.toUpperCase()}_${todayIso()}.csv`);
        return;
      }

      if (method === 'GET' && pathname === '/api/backup') {
        db.createBackupFile();
        sendBytes(
          res,
          200,
          Buffer.from(JSON.stringify(db.data, null, 2), 'utf8'),
          'application/json; charset=utf-8',
          `SimpleDeck_Backup_${todayIso()}.json`,
        );
        return;
      }

      if (method === 'POST' && pathname === '/api/backup/restore') {
        const body = await readJsonBody(req);
        db.replaceAll(body);
        sendJson(res, 200, { ok: true });
        return;
      }

      if (method === 'POST' && pathname === '/api/whatsapp/log') {
        const body = await readJsonBody(req);
        const log = {
          id: uid('wa'),
          recipientPhone: body.recipientPhone,
          invoiceNumber: body.invoiceNumber,
          mode: body.mode || 'CLICK_TO_CHAT',
          status: 'OPENED',
          sentAt: new Date().toISOString(),
        };
        db.data.whatsappLogs.push(log);
        db.save();
        sendJson(res, 201, log);
        return;
      }

      sendJson(res, 404, { error: `Not found: ${method} ${pathname}` });
    } catch (error) {
      sendJson(res, 400, { error: error instanceof Error ? error.message : String(error) });
    }
  });

  const start = () =>
    new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(port, host, () => resolve({ port, host, lanUrls: getLanUrls(port), db }));
    });

  const stop = () =>
    new Promise((resolve) => {
      server.close(() => resolve());
    });

  return { server, db, start, stop };
};

module.exports = { createSimpleDeckServer, getLanUrls };

if (require.main === module) {
  const port = Number(process.env.SIMPLEDECK_PORT || 3000);
  const dataDir = process.env.SIMPLEDECK_DATA_DIR || path.join(os.homedir(), '.simpledeck');
  const instance = createSimpleDeckServer({ dataDir, port });
  instance.start().then((info) => {
    console.log(`SimpleDeck LAN Server listening on http://127.0.0.1:${info.port}`);
    for (const url of info.lanUrls) {
      console.log(`  LAN URL for Counter PCs: ${url}`);
    }
  });
}
