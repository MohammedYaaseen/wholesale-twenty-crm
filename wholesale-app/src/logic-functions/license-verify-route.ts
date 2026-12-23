import { defineLogicFunction, type RoutePayload } from 'twenty-sdk/define';
import { Response } from 'twenty-sdk/logic-function';

import { LF_LICENSE_VERIFY_ROUTE } from 'src/constants/universal-identifiers';
import { verifySimpleDeckLicense } from 'src/domain/license-engine';

type VerifyBody = {
  licenseKey?: string;
  requestedCounterCount?: number;
};

const handler = async (event: RoutePayload): Promise<Response> => {
  const body = (event.body as VerifyBody | null) ?? {};
  const licenseKey = body.licenseKey ?? process.env.SIMPLEDECK_LICENSE_KEY ?? '';
  const secret = process.env.SIMPLEDECK_LICENSE_SECRET ?? '';

  const result = verifySimpleDeckLicense({
    licenseKey,
    secret,
    asOfDateIso: new Date().toISOString().slice(0, 10),
    requestedCounterCount: body.requestedCounterCount,
  });

  return new Response(JSON.stringify(result), {
    status: result.valid ? 200 : 403,
    headers: { 'Content-Type': 'application/json' },
  });
};

export default defineLogicFunction({
  universalIdentifier: LF_LICENSE_VERIFY_ROUTE,
  name: 'simpledeck-license-verify-route',
  description: 'Verifies offline HMAC-SHA256 SimpleDeck shop license key and counter seat limit.',
  timeoutSeconds: 15,
  handler,
  httpRouteTriggerSettings: {
    path: '/simpledeck/license/verify',
    httpMethod: 'POST',
    isAuthRequired: true,
  },
});
