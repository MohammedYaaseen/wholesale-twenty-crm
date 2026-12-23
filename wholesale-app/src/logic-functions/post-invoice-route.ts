import { defineLogicFunction, type RoutePayload } from 'twenty-sdk/define';
import { Response } from 'twenty-sdk/logic-function';

import { LF_POST_INVOICE_ROUTE } from 'src/constants/universal-identifiers';
import { planCounterInvoicePost } from 'src/domain/invoice-poster';

const handler = async (event: RoutePayload): Promise<Response> => {
  try {
    const body = event.body as Parameters<typeof planCounterInvoicePost>[0] | null;
    if (!body) {
      return new Response(
        JSON.stringify({ success: false, error: 'Request body is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    }

    const plan = planCounterInvoicePost(body);
    return new Response(JSON.stringify({ success: true, plan }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invoice posting failed';
    return new Response(JSON.stringify({ success: false, error: message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export default defineLogicFunction({
  universalIdentifier: LF_POST_INVOICE_ROUTE,
  name: 'simpledeck-post-invoice-route',
  description: 'Computes GST, tier pricing, FEFO/FIFO batch deductions, credit checks, ledger entries, and WhatsApp link for a counter invoice.',
  timeoutSeconds: 30,
  handler,
  httpRouteTriggerSettings: {
    path: '/simpledeck/invoices/post',
    httpMethod: 'POST',
    isAuthRequired: true,
  },
});
