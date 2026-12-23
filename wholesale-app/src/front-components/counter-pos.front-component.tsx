import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';

import { FC_COUNTER_POS } from 'src/constants/universal-identifiers';
import {
  processKeyboardWedgeKey,
  type ScannerBufferState,
} from 'src/domain/barcode-engine';
import { calculateGstInvoice } from 'src/domain/gst-engine';
import {
  buildInvoiceWhatsAppMessage,
  buildWhatsAppClickToChatUrl,
} from 'src/domain/whatsapp-builder';

type CartLine = {
  id: string;
  barcode: string;
  name: string;
  hsnCode: string;
  qty: number;
  unitCode: string;
  unitRate: number;
  discountPercent: number;
  gstRatePercent: number;
  batchNumber?: string;
};

type HeldBill = {
  id: string;
  label: string;
  buyerName: string;
  buyerStateCode: string;
  buyerPhone: string;
  lines: CartLine[];
};

const SHOP_STATE_CODE = '33';
const SHOP_NAME = 'SimpleDeck Wholesale';

const CounterPos = () => {
  const [counterId, setCounterId] = useState('C1');
  const [buyerName, setBuyerName] = useState('Walk-in Retailer');
  const [buyerStateCode, setBuyerStateCode] = useState(SHOP_STATE_CODE);
  const [buyerPhone, setBuyerPhone] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [lines, setLines] = useState<CartLine[]>([]);
  const [cashPaid, setCashPaid] = useState('0');
  const [upiPaid, setUpiPaid] = useState('0');
  const [heldBills, setHeldBills] = useState<HeldBill[]>([]);
  const [statusMessage, setStatusMessage] = useState('');
  const scannerRef = useRef<ScannerBufferState>({
    buffer: '',
    lastKeyTimeMs: 0,
    burstKeyCount: 0,
  });

  const addScannedItem = useCallback((rawBarcode: string) => {
    const barcode = rawBarcode.trim();
    if (!barcode) return;

    setLines((current) => {
      const existing = current.find((line) => line.barcode === barcode);
      if (existing) {
        return current.map((line) =>
          line.barcode === barcode ? { ...line, qty: line.qty + 1 } : line,
        );
      }
      return [
        ...current,
        {
          id: `${barcode}-${Date.now()}`,
          barcode,
          name: `Item ${barcode}`,
          hsnCode: '0000',
          qty: 1,
          unitCode: 'PCS',
          unitRate: 100,
          discountPercent: 0,
          gstRatePercent: 18,
        },
      ];
    });
    setStatusMessage(`Scanned ${barcode}`);
    setBarcodeInput('');
  }, []);

  // Global USB HID wedge listener so scans work even when focus leaves the barcode input.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const result = processKeyboardWedgeKey({
        state: scannerRef.current,
        key: event.key,
        timestampMs: Date.now(),
      });
      scannerRef.current = result.nextState;
      if (result.scannedBarcode) {
        addScannedItem(result.scannedBarcode);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [addScannedItem]);

  const totals = useMemo(
    () =>
      calculateGstInvoice(
        lines.map((line) => ({
          hsnCode: line.hsnCode,
          qty: line.qty,
          unitRate: line.unitRate,
          discountPercent: line.discountPercent,
          gstRatePercent: line.gstRatePercent,
        })),
        SHOP_STATE_CODE,
        buyerStateCode,
      ),
    [lines, buyerStateCode],
  );

  const paidAmount = (Number(cashPaid) || 0) + (Number(upiPaid) || 0);
  const balanceDue = Math.max(0, totals.grandTotal - paidAmount);

  const handleHoldBill = () => {
    if (lines.length === 0) return;
    const bill: HeldBill = {
      id: `hold-${Date.now()}`,
      label: `${buyerName} (${lines.length} items)`,
      buyerName,
      buyerStateCode,
      buyerPhone,
      lines,
    };
    setHeldBills((current) => [bill, ...current]);
    setLines([]);
    setStatusMessage(`Held bill: ${bill.label}`);
  };

  const handleResumeBill = (billId: string) => {
    const bill = heldBills.find((entry) => entry.id === billId);
    if (!bill) return;
    setBuyerName(bill.buyerName);
    setBuyerStateCode(bill.buyerStateCode);
    setBuyerPhone(bill.buyerPhone);
    setLines(bill.lines);
    setHeldBills((current) => current.filter((entry) => entry.id !== billId));
    setStatusMessage(`Resumed ${bill.label}`);
  };

  const handleShareWhatsApp = () => {
    if (!buyerPhone.trim()) {
      setStatusMessage('Enter retailer WhatsApp phone number first.');
      return;
    }
    try {
      const message = buildInvoiceWhatsAppMessage({
        shopName: SHOP_NAME,
        retailerName: buyerName,
        invoiceNumber: `DRAFT-${counterId}`,
        invoiceDate: new Date().toISOString().slice(0, 10),
        grandTotal: totals.grandTotal,
        balanceDue,
      });
      const url = buildWhatsAppClickToChatUrl(buyerPhone, message);
      window.open(url, '_blank', 'noopener,noreferrer');
      setStatusMessage('Opened WhatsApp invoice link.');
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? error.message : 'Invalid phone number',
      );
    }
  };

  const updateLine = (id: string, patch: Partial<CartLine>) => {
    setLines((current) =>
      current.map((line) => (line.id === id ? { ...line, ...patch } : line)),
    );
  };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: 16, display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong style={{ fontSize: 16 }}>SimpleDeck Counter POS</strong>
        <label style={{ fontSize: 12 }}>
          Counter:{' '}
          <input
            value={counterId}
            onChange={(event) => setCounterId(event.target.value)}
            style={{ width: 52, padding: 4 }}
          />
        </label>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 8 }}>
        <input
          placeholder="Retailer Name"
          value={buyerName}
          onChange={(event) => setBuyerName(event.target.value)}
          style={{ padding: 6 }}
        />
        <input
          placeholder="POS State (e.g. 33)"
          value={buyerStateCode}
          onChange={(event) => setBuyerStateCode(event.target.value)}
          style={{ padding: 6 }}
        />
        <input
          placeholder="WhatsApp Phone"
          value={buyerPhone}
          onChange={(event) => setBuyerPhone(event.target.value)}
          style={{ padding: 6 }}
        />
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          addScannedItem(barcodeInput);
        }}
        style={{ display: 'flex', gap: 8 }}
      >
        <input
          autoFocus
          placeholder="Scan barcode or type SKU and press Enter"
          value={barcodeInput}
          onChange={(event) => setBarcodeInput(event.target.value)}
          style={{ flex: 1, padding: 8 }}
        />
        <button type="submit" style={{ padding: '8px 14px' }}>
          Add
        </button>
      </form>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '1px solid #d0d7de' }}>
            <th>Item</th>
            <th>Qty</th>
            <th>Unit</th>
            <th>Rate</th>
            <th>Disc%</th>
            <th>GST%</th>
            <th>Total</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => (
            <tr key={line.id} style={{ borderBottom: '1px solid #eaeef2' }}>
              <td>{line.name}</td>
              <td>
                <input
                  type="number"
                  min={0}
                  value={line.qty}
                  onChange={(event) =>
                    updateLine(line.id, { qty: Number(event.target.value) || 0 })
                  }
                  style={{ width: 52 }}
                />
              </td>
              <td>{line.unitCode}</td>
              <td>
                <input
                  type="number"
                  min={0}
                  value={line.unitRate}
                  onChange={(event) =>
                    updateLine(line.id, { unitRate: Number(event.target.value) || 0 })
                  }
                  style={{ width: 70 }}
                />
              </td>
              <td>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={line.discountPercent}
                  onChange={(event) =>
                    updateLine(line.id, {
                      discountPercent: Number(event.target.value) || 0,
                    })
                  }
                  style={{ width: 48 }}
                />
              </td>
              <td>{line.gstRatePercent}%</td>
              <td>{totals.lines[index]?.lineTotal.toFixed(2) ?? '0.00'}</td>
              <td>
                <button
                  type="button"
                  onClick={() =>
                    setLines((current) => current.filter((item) => item.id !== line.id))
                  }
                >
                  ×
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
        <div>
          <div>Taxable: INR {totals.taxableTotal.toFixed(2)}</div>
          {totals.isInterState ? (
            <div>IGST: INR {totals.igstTotal.toFixed(2)}</div>
          ) : (
            <div>
              CGST: INR {totals.cgstTotal.toFixed(2)} | SGST: INR {totals.sgstTotal.toFixed(2)}
            </div>
          )}
          <div>Round Off: INR {totals.roundOff.toFixed(2)}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <strong style={{ fontSize: 18 }}>Total: INR {totals.grandTotal.toFixed(2)}</strong>
          <div>Balance Due (Credit): INR {balanceDue.toFixed(2)}</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12 }}>
        <label>
          Cash:{' '}
          <input
            type="number"
            min={0}
            value={cashPaid}
            onChange={(event) => setCashPaid(event.target.value)}
            style={{ width: 80 }}
          />
        </label>
        <label>
          UPI:{' '}
          <input
            type="number"
            min={0}
            value={upiPaid}
            onChange={(event) => setUpiPaid(event.target.value)}
            style={{ width: 80 }}
          />
        </label>
        <button type="button" onClick={handleHoldBill}>
          Hold Bill
        </button>
        <button type="button" onClick={handleShareWhatsApp}>
          Share WhatsApp
        </button>
      </div>

      {heldBills.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', fontSize: 11 }}>
          <span>Held:</span>
          {heldBills.map((bill) => (
            <button key={bill.id} type="button" onClick={() => handleResumeBill(bill.id)}>
              {bill.label}
            </button>
          ))}
        </div>
      )}

      {statusMessage && <div style={{ fontSize: 12, color: '#0969da' }}>{statusMessage}</div>}
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: FC_COUNTER_POS,
  name: 'simpledeck-counter-pos',
  description: 'Fast barcode-first GST billing screen for wholesale LAN counters.',
  component: CounterPos,
});
