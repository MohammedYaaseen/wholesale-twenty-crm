import { defineLogicFunction, type RoutePayload } from 'twenty-sdk/define';
import { Response } from 'twenty-sdk/logic-function';

import { LF_GSTR1_EXPORT_ROUTE } from 'src/constants/universal-identifiers';
import {
  buildGstr1B2bCsv,
  buildGstr1B2csCsv,
  buildGstr1CdnrCsv,
  buildGstr1HsnCsv,
  type GstrCreditNoteRecord,
  type GstrInvoiceRecord,
} from 'src/domain/gstr-export';

type Gstr1ExportBody = {
  invoices?: GstrInvoiceRecord[];
  creditNotes?: GstrCreditNoteRecord[];
};

const handler = async (event: RoutePayload): Promise<Response> => {
  const body = (event.body as Gstr1ExportBody | null) ?? {};
  const invoices = body.invoices ?? [];
  const creditNotes = body.creditNotes ?? [];

  return new Response(
    JSON.stringify({
      success: true,
      b2bCsv: buildGstr1B2bCsv(invoices),
      b2csCsv: buildGstr1B2csCsv(invoices),
      hsnCsv: buildGstr1HsnCsv(invoices),
      cdnrCsv: buildGstr1CdnrCsv(creditNotes),
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
};

export default defineLogicFunction({
  universalIdentifier: LF_GSTR1_EXPORT_ROUTE,
  name: 'simpledeck-gstr1-export-route',
  description: 'Generates GSTR-1 B2B, B2CS, HSN summary, and CDNR CSV files.',
  timeoutSeconds: 30,
  handler,
  httpRouteTriggerSettings: {
    path: '/simpledeck/reports/gstr1',
    httpMethod: 'POST',
    isAuthRequired: true,
  },
});
