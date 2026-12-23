import { defineLogicFunction, type RoutePayload } from 'twenty-sdk/define';
import { Response } from 'twenty-sdk/logic-function';

import { LF_WHATSAPP_SEND_ROUTE } from 'src/constants/universal-identifiers';
import {
  buildInvoiceWhatsAppMessage,
  buildWhatsAppClickToChatUrl,
} from 'src/domain/whatsapp-builder';
import {
  buildCloudApiInvoiceDocumentPayload,
  buildCloudApiTextPayload,
  sendWhatsAppCloudMessage,
} from 'src/domain/whatsapp-cloud-adapter';

type WhatsAppRouteBody = {
  mode?: 'CLICK_TO_CHAT' | 'CLOUD_API';
  recipientPhone: string;
  shopName: string;
  retailerName: string;
  invoiceNumber: string;
  invoiceDate: string;
  grandTotal: number;
  balanceDue: number;
  upiVpa?: string;
  documentUrl?: string;
  filename?: string;
};

const handler = async (event: RoutePayload): Promise<Response> => {
  try {
    const body = event.body as WhatsAppRouteBody | null;
    if (!body?.recipientPhone) {
      return new Response(
        JSON.stringify({ success: false, error: 'recipientPhone is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    }

    const message = buildInvoiceWhatsAppMessage({
      shopName: body.shopName,
      retailerName: body.retailerName,
      invoiceNumber: body.invoiceNumber,
      invoiceDate: body.invoiceDate,
      grandTotal: body.grandTotal,
      balanceDue: body.balanceDue,
      upiVpa: body.upiVpa,
    });

    const mode = body.mode ?? 'CLICK_TO_CHAT';
    if (mode === 'CLICK_TO_CHAT') {
      const clickToChatUrl = buildWhatsAppClickToChatUrl(body.recipientPhone, message);
      return new Response(
        JSON.stringify({ success: true, mode, status: 'OPENED', url: clickToChatUrl, message }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    const accessToken = process.env.WHATSAPP_CLOUD_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    if (!accessToken || !phoneNumberId) {
      return new Response(
        JSON.stringify({
          success: false,
          mode,
          error: 'Cloud API credentials missing; set WHATSAPP_CLOUD_TOKEN and WHATSAPP_PHONE_NUMBER_ID or use CLICK_TO_CHAT mode.',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    }

    const payload = body.documentUrl
      ? buildCloudApiInvoiceDocumentPayload({
          recipientPhone: body.recipientPhone,
          documentUrl: body.documentUrl,
          filename: body.filename ?? `${body.invoiceNumber.replace(/[^A-Za-z0-9-_]/g, '_')}.pdf`,
          caption: message,
        })
      : buildCloudApiTextPayload({ recipientPhone: body.recipientPhone, message });

    const result = await sendWhatsAppCloudMessage({
      config: { accessToken, phoneNumberId },
      payload,
    });

    return new Response(
      JSON.stringify({
        success: result.ok,
        mode,
        status: result.ok ? 'SENT' : 'FAILED',
        providerMessageId: result.providerMessageId,
        error: result.error,
      }),
      { status: result.ok ? 200 : 502, headers: { 'Content-Type': 'application/json' } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'WhatsApp send failed';
    return new Response(JSON.stringify({ success: false, error: message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export default defineLogicFunction({
  universalIdentifier: LF_WHATSAPP_SEND_ROUTE,
  name: 'simpledeck-whatsapp-send-route',
  description: 'Sends invoice summary via free WhatsApp click-to-chat (Mode A) or Meta Cloud API (Mode B).',
  timeoutSeconds: 30,
  handler,
  httpRouteTriggerSettings: {
    path: '/simpledeck/whatsapp/send',
    httpMethod: 'POST',
    isAuthRequired: true,
  },
});
