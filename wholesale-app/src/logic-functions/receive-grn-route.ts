import { defineLogicFunction, type RoutePayload } from 'twenty-sdk/define';
import { Response } from 'twenty-sdk/logic-function';

import { LF_GRN_PLAN_ROUTE } from 'src/constants/universal-identifiers';
import { planGoodsReceipt } from 'src/domain/po-grn-engine';

const handler = async (event: RoutePayload): Promise<Response> => {
  try {
    const body = event.body as Parameters<typeof planGoodsReceipt>[0] | null;
    if (!body) {
      return new Response(
        JSON.stringify({ success: false, error: 'Request body is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    }

    const plan = planGoodsReceipt(body);
    return new Response(JSON.stringify({ success: true, plan }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'GRN planning failed';
    return new Response(JSON.stringify({ success: false, error: message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export default defineLogicFunction({
  universalIdentifier: LF_GRN_PLAN_ROUTE,
  name: 'simpledeck-grn-plan-route',
  description: 'Plans Goods Receipt Note batch updates, pro-rata landing costs, and PO status transition.',
  timeoutSeconds: 30,
  handler,
  httpRouteTriggerSettings: {
    path: '/simpledeck/grn/plan',
    httpMethod: 'POST',
    isAuthRequired: true,
  },
});
