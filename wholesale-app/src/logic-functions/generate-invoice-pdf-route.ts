import { defineLogicFunction, type RoutePayload } from 'twenty-sdk/define';
import { Response } from 'twenty-sdk/logic-function';

import { LF_INVOICE_PDF_ROUTE } from 'src/constants/universal-identifiers';
import {
  generateGstInvoiceA4Pdf,
  generateThermal80mmPdf,
  type GstInvoicePdfInput,
} from 'src/domain/pdf-invoice-engine';

type InvoicePdfRequestBody = GstInvoicePdfInput & {
  format?: 'A4' | 'THERMAL_80MM';
};

const handler = async (event: RoutePayload): Promise<Response> => {
  try {
    const body = event.body as InvoicePdfRequestBody | null;
    if (!body) {
      return new Response(
        JSON.stringify({ success: false, error: 'Request body is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    }

    const format = body.format ?? 'A4';
    const pdfBytes =
      format === 'THERMAL_80MM'
        ? await generateThermal80mmPdf(body)
        : await generateGstInvoiceA4Pdf(body);
    const pdfBase64 = Buffer.from(pdfBytes).toString('base64');

    return new Response(
      JSON.stringify({
        success: true,
        format,
        filename: `${body.invoiceNumber.replace(/[^A-Za-z0-9-_]/g, '_')}_${format}.pdf`,
        mimeType: 'application/pdf',
        pdfBase64,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'PDF generation failed';
    return new Response(JSON.stringify({ success: false, error: message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export default defineLogicFunction({
  universalIdentifier: LF_INVOICE_PDF_ROUTE,
  name: 'simpledeck-invoice-pdf-route',
  description: 'Generates offline A4 GST Tax Invoice or 80mm thermal slip PDF (base64).',
  timeoutSeconds: 30,
  handler,
  httpRouteTriggerSettings: {
    path: '/simpledeck/invoices/pdf',
    httpMethod: 'POST',
    isAuthRequired: true,
  },
});
