import { describe, expect, it } from 'vitest';

import {
  buildInvoiceWhatsAppMessage,
  buildWhatsAppClickToChatUrl,
  normalizeIndianWhatsAppPhone,
} from 'src/domain/whatsapp-builder';

describe('whatsapp-builder', () => {
  it('normalizes Indian phone formats to 91XXXXXXXXXX', () => {
    expect(normalizeIndianWhatsAppPhone('98765 43210')).toBe('919876543210');
    expect(normalizeIndianWhatsAppPhone('09876543210')).toBe('919876543210');
    expect(normalizeIndianWhatsAppPhone('+91 98765-43210')).toBe('919876543210');
    expect(() => normalizeIndianWhatsAppPhone('12345')).toThrow(/Invalid Indian phone/);
  });

  it('builds invoice summary message and wa.me click-to-chat URL', () => {
    const message = buildInvoiceWhatsAppMessage({
      shopName: 'Sri Lakshmi Traders',
      retailerName: 'Balaji Stores',
      invoiceNumber: 'SD/26-27/00042',
      invoiceDate: '2026-12-23',
      grandTotal: 4720,
      balanceDue: 2720,
      upiVpa: 'srilakshmi@upi',
    });
    expect(message).toContain('SD/26-27/00042');
    expect(message).toContain('UPI Payment ID: srilakshmi@upi');

    const url = buildWhatsAppClickToChatUrl('9876543210', message);
    expect(url.startsWith('https://wa.me/919876543210?text=')).toBe(true);
    expect(decodeURIComponent(url.split('?text=')[1])).toBe(message);
  });
});
