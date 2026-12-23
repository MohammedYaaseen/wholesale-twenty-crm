import { normalizeIndianWhatsAppPhone } from 'src/domain/whatsapp-builder';

export type WhatsAppCloudConfig = {
  apiVersion?: string;
  phoneNumberId: string;
  accessToken: string;
};

export type WhatsAppSendResult = {
  ok: boolean;
  providerMessageId?: string;
  error?: string;
  statusCode: number;
};

export type FetchLike = (
  url: string,
  init: {
    method: string;
    headers: Record<string, string>;
    body: string;
  },
) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<Record<string, unknown>>;
}>;

export const buildCloudApiTextPayload = (params: {
  recipientPhone: string;
  message: string;
}) => ({
  messaging_product: 'whatsapp',
  recipient_type: 'individual',
  to: normalizeIndianWhatsAppPhone(params.recipientPhone),
  type: 'text',
  text: { preview_url: false, body: params.message },
});

export const buildCloudApiInvoiceDocumentPayload = (params: {
  recipientPhone: string;
  documentUrl: string;
  filename: string;
  caption: string;
}) => ({
  messaging_product: 'whatsapp',
  recipient_type: 'individual',
  to: normalizeIndianWhatsAppPhone(params.recipientPhone),
  type: 'document',
  document: {
    link: params.documentUrl,
    filename: params.filename,
    caption: params.caption,
  },
});

export const sendWhatsAppCloudMessage = async (params: {
  config: WhatsAppCloudConfig;
  payload: Record<string, unknown>;
  fetchImpl?: FetchLike;
}): Promise<WhatsAppSendResult> => {
  const version = params.config.apiVersion ?? 'v21.0';
  const endpoint = `https://graph.facebook.com/${version}/${params.config.phoneNumberId}/messages`;
  const fetchFn: FetchLike = params.fetchImpl ?? (globalThis.fetch as unknown as FetchLike);

  const response = await fetchFn(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${params.config.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params.payload),
  });

  const data = await response.json();
  if (!response.ok) {
    const errObj = data.error as { message?: string } | undefined;
    return {
      ok: false,
      statusCode: response.status,
      error: errObj?.message ?? `WhatsApp Cloud API returned HTTP ${response.status}`,
    };
  }

  const messages = data.messages as Array<{ id?: string }> | undefined;
  return {
    ok: true,
    statusCode: response.status,
    providerMessageId: messages?.[0]?.id,
  };
};
