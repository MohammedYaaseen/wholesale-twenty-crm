// Mode A (click-to-chat) WhatsApp delivery helpers; Mode B Cloud API plugs in later.
export const normalizeIndianWhatsAppPhone = (rawPhone: string): string => {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return `91${digits.slice(1)}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits;
  }
  throw new Error(`Invalid Indian phone number for WhatsApp: ${rawPhone}`);
};

export const buildInvoiceWhatsAppMessage = (params: {
  shopName: string;
  retailerName: string;
  invoiceNumber: string;
  invoiceDate: string;
  grandTotal: number;
  balanceDue: number;
  upiVpa?: string;
}): string => {
  const lines = [
    `Hello ${params.retailerName},`,
    `Thank you for your order with *${params.shopName}*.`,
    `Invoice: *${params.invoiceNumber}* (${params.invoiceDate})`,
    `Total: INR ${params.grandTotal.toFixed(2)}`,
    `Balance Due: INR ${params.balanceDue.toFixed(2)}`,
  ];
  if (params.upiVpa && params.balanceDue > 0) {
    lines.push(`UPI Payment ID: ${params.upiVpa}`);
  }
  lines.push('Please find the GST Tax Invoice PDF attached.');
  return lines.join('\n');
};

export const buildWhatsAppClickToChatUrl = (
  rawPhone: string,
  message: string,
): string => {
  const phone = normalizeIndianWhatsAppPhone(rawPhone);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
};
