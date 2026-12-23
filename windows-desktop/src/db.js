const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const engines = require('./engines.cjs');

const uid = (prefix) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;

const todayIso = () => new Date().toISOString().slice(0, 10);

const createDefaultData = () => {
  const fy = engines.getIndianFinancialYear(new Date());
  const fyShort = fy.slice(2); // e.g. '26-27'
  const today = todayIso();

  const whId = uid('wh');
  const pRiceId = uid('prod');
  const pOilId = uid('prod');
  const pSoapId = uid('prod');
  const retId = uid('party');
  const supId = uid('party');

  return {
    meta: { version: 1, createdAt: new Date().toISOString(), lastUpdatedAt: new Date().toISOString() },
    shop: {
      legalName: 'SimpleDeck Wholesale Traders',
      tradeName: 'SimpleDeck Wholesale',
      gstin: '',
      stateCode: '33',
      address: 'Main Market Road, Chennai 600001',
      phone: '9876543210',
      bankDetails: '',
      upiVpa: '',
      financialYear: fy,
      allowNegativeStock: false,
      batchStrategy: 'FEFO',
      nearExpiryDays: 30,
      whatsappMode: 'CLICK_TO_CHAT',
      whatsappCloudToken: '',
      whatsappPhoneNumberId: '',
    },
    invoiceSeries: {
      TAX_INVOICE: { prefix: `SD/${fyShort}/`, nextNumber: 1, padLength: 5, financialYear: fy },
      CREDIT_NOTE: { prefix: `CN/${fyShort}/`, nextNumber: 1, padLength: 5, financialYear: fy },
      PURCHASE_ORDER: { prefix: `PO/${fyShort}/`, nextNumber: 1, padLength: 5, financialYear: fy },
    },
    barcodeSeq: 1004,
    priceTiers: [
      { id: uid('tier'), code: 'WALKIN', name: 'Walk-in', defaultDiscountPercent: 0 },
      { id: uid('tier'), code: 'SILVER', name: 'Silver Retailer', defaultDiscountPercent: 2 },
      { id: uid('tier'), code: 'GOLD', name: 'Gold Retailer', defaultDiscountPercent: 5 },
    ],
    warehouses: [{ id: whId, code: 'MAIN', name: 'Main Godown', address: 'Shop Floor', isDefault: true }],
    parties: [
      {
        id: retId,
        name: 'Sri Balaji Stores',
        partyType: 'RETAILER',
        gstin: '',
        stateCode: '33',
        address: 'Anna Nagar, Chennai',
        phone: '9840011223',
        whatsappPhone: '9840011223',
        priceTierCode: 'GOLD',
        creditLimit: 50000,
        creditDays: 30,
        currentBalance: 0,
      },
      {
        id: supId,
        name: 'Cauvery Agro Mills',
        partyType: 'SUPPLIER',
        gstin: '',
        stateCode: '33',
        address: 'Madurai',
        phone: '9443011223',
        whatsappPhone: '9443011223',
        priceTierCode: 'WALKIN',
        creditLimit: 0,
        creditDays: 30,
        currentBalance: 0,
      },
    ],
    products: [
      {
        id: pRiceId,
        name: 'Basmati Rice 5kg',
        sku: 'RICE-5KG',
        barcode: engines.generateInternalEan13(1001),
        hsnCode: '1006',
        gstRatePercent: 5,
        cessPercent: 0,
        mrp: 520,
        baseUnit: 'BAG',
        defaultWholesaleRate: 440,
        minimumOrderQty: 1,
        reorderLevel: 15,
        trackExpiry: true,
        isActive: true,
        unitConversions: [{ unitCode: 'SACK', multiplierToBase: 5 }],
        priceRules: [{ id: uid('pr'), tierCode: 'GOLD', minQty: 10, unitRate: 415, discountPercent: 0, priority: 10, isActive: true }],
      },
      {
        id: pOilId,
        name: 'Sunflower Oil 1L',
        sku: 'OIL-1L',
        barcode: engines.generateInternalEan13(1002),
        hsnCode: '1512',
        gstRatePercent: 5,
        cessPercent: 0,
        mrp: 155,
        baseUnit: 'PCS',
        defaultWholesaleRate: 132,
        minimumOrderQty: 1,
        reorderLevel: 24,
        trackExpiry: true,
        isActive: true,
        unitConversions: [{ unitCode: 'BOX', multiplierToBase: 12 }],
        priceRules: [{ id: uid('pr'), minQty: 24, unitRate: 124, discountPercent: 0, priority: 10, isActive: true }],
      },
      {
        id: pSoapId,
        name: 'Bath Soap 100g',
        sku: 'SOAP-100',
        barcode: engines.generateInternalEan13(1003),
        hsnCode: '3401',
        gstRatePercent: 18,
        cessPercent: 0,
        mrp: 45,
        baseUnit: 'PCS',
        defaultWholesaleRate: 34,
        minimumOrderQty: 1,
        reorderLevel: 30,
        trackExpiry: false,
        isActive: true,
        unitConversions: [
          { unitCode: 'DOZ', multiplierToBase: 12 },
          { unitCode: 'CTN', multiplierToBase: 144 },
        ],
        priceRules: [{ id: uid('pr'), minQty: 144, unitRate: 30, discountPercent: 2, priority: 10, isActive: true }],
      },
    ],
    batches: [
      {
        id: uid('batch'),
        productId: pRiceId,
        warehouseId: whId,
        batchNumber: 'BR-2612',
        mfgDateIso: today,
        expiryDateIso: '2027-12-31',
        purchaseRate: 390,
        landingCost: 395,
        qtyAvailable: 60,
        rackLocation: 'A-1',
        receivedAtIso: today,
      },
      {
        id: uid('batch'),
        productId: pOilId,
        warehouseId: whId,
        batchNumber: 'SO-2612',
        mfgDateIso: today,
        expiryDateIso: '2027-06-30',
        purchaseRate: 118,
        landingCost: 120,
        qtyAvailable: 120,
        rackLocation: 'B-2',
        receivedAtIso: today,
      },
      {
        id: uid('batch'),
        productId: pSoapId,
        warehouseId: whId,
        batchNumber: 'BS-2612',
        mfgDateIso: today,
        purchaseRate: 26,
        landingCost: 26.5,
        qtyAvailable: 288,
        rackLocation: 'C-1',
        receivedAtIso: today,
      },
    ],
    movements: [],
    purchaseOrders: [],
    goodsReceipts: [],
    invoices: [],
    creditNotes: [],
    ledgerEntries: [],
    payments: [],
    whatsappLogs: [],
  };
};

class LocalDatabase {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.filePath = path.join(dataDir, 'simpledeck-db.json');
    this.backupsDir = path.join(dataDir, 'backups');
    fs.mkdirSync(this.backupsDir, { recursive: true });
    this.data = this.#loadOrSeed();
  }

  #loadOrSeed() {
    if (fs.existsSync(this.filePath)) {
      const parsed = JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
      return parsed;
    }
    const seeded = createDefaultData();
    this.data = seeded;
    this.save();
    return seeded;
  }

  save() {
    this.data.meta.lastUpdatedAt = new Date().toISOString();
    const tmpPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(this.data, null, 2), 'utf8');
    fs.renameSync(tmpPath, this.filePath);
  }

  createBackupFile() {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const outPath = path.join(this.backupsDir, `simpledeck-backup-${stamp}.json`);
    fs.writeFileSync(outPath, JSON.stringify(this.data, null, 2), 'utf8');
    return outPath;
  }

  replaceAll(nextData) {
    if (!nextData || typeof nextData !== 'object' || !nextData.shop || !Array.isArray(nextData.products)) {
      throw new Error('Invalid SimpleDeck backup JSON structure');
    }
    this.createBackupFile();
    this.data = nextData;
    this.save();
  }
}

module.exports = { LocalDatabase, uid, todayIso, createDefaultData };
