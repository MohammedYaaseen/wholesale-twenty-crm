import { describe, expect, it, vi } from 'vitest';

import {
  buildCloudApiInvoiceDocumentPayload,
  buildCloudApiTextPayload,
  sendWhatsAppCloudMessage,
} from 'src/domain/whatsapp-cloud-adapter';

describe('whatsapp-cloud-adapter', () => {
  it('builds valid text and PDF document Cloud API payloads with normalized phone', () => {
    const textPayload = buildCloudApiTextPayload({
      recipientPhone: '9876543210',
      message: 'Invoice attached',
    });
    expect(textPayload.to).toBe('919876543210');
    expect(textPayload.type).toBe('text');

    const docPayload = buildCloudApiInvoiceDocumentPayload({
      recipientPhone: '+91 98765-43210',
      documentUrl: 'https://shop.local/invoices/INV-1.pdf',
      filename: 'INV-1.pdf',
      caption: 'GST Invoice',
    });
    expect(docPayload.to).toBe('919876543210');
    expect(docPayload.document.link).toBe('https://shop.local/invoices/INV-1.pdf');
  });

  it('sends via Graph API endpoint and handles success and error responses', async () => {
    const okFetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ messages: [{ id: 'wamid.12345' }] }),
    }));

    const okResult = await sendWhatsAppCloudMessage({
      config: { phoneNumberId: '100200300', accessToken: 'tok-test' },
      payload: { messaging_product: 'whatsapp' },
      fetchImpl: okFetch,
    });
    expect(okResult.ok).toBe(true);
    expect(okResult.providerMessageId).toBe('wamid.12345');
    expect(okFetch).toHaveBeenCalledWith(
      'https://graph.facebook.com/v21.0/100200300/messages',
      expect.objectContaining({ method: 'POST' }),
    );

    const failFetch = vi.fn(async () => ({
      ok: false,
      status: 401,
      json: async () => ({ error: { message: 'Invalid token' } }),
    }));
    const failResult = await sendWhatsAppCloudMessage({
      config: { phoneNumberId: '100200300', accessToken: 'bad' },
      payload: {},
      fetchImpl: failFetch,
    });
    expect(failResult.ok).toBe(false);
    expect(failResult.error).toBe('Invalid token');
  });
});
