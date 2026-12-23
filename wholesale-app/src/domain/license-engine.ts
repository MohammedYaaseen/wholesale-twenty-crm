import { createHmac, timingSafeEqual } from 'node:crypto';

export type SimpleDeckLicensePayload = {
  licenseId: string;
  shopName: string;
  maxCounters: number;
  expiresOnIso: string; // YYYY-MM-DD
  plan: 'PILOT' | 'STANDARD' | 'PRO';
};

export type LicenseVerificationResult = {
  valid: boolean;
  reason?: string;
  payload?: SimpleDeckLicensePayload;
  daysRemaining?: number;
};

const toBase64Url = (input: string): string =>
  Buffer.from(input, 'utf8').toString('base64url');

const fromBase64Url = (input: string): string =>
  Buffer.from(input, 'base64url').toString('utf8');

const signBody = (encodedPayload: string, secret: string): string =>
  createHmac('sha256', secret).update(encodedPayload).digest('base64url');

// Offline HMAC-SHA256 license format: SD1.<base64url(json)>.<base64url(sig)>.
export const issueSimpleDeckLicense = (
  payload: SimpleDeckLicensePayload,
  secret: string,
): string => {
  if (!secret || secret.length < 16) {
    throw new Error('License signing secret must be at least 16 characters');
  }
  const encoded = toBase64Url(JSON.stringify(payload));
  const signature = signBody(encoded, secret);
  return `SD1.${encoded}.${signature}`;
};

export const verifySimpleDeckLicense = (params: {
  licenseKey: string;
  secret: string;
  asOfDateIso: string;
  requestedCounterCount?: number;
}): LicenseVerificationResult => {
  const parts = params.licenseKey.trim().split('.');
  if (parts.length !== 3 || parts[0] !== 'SD1') {
    return { valid: false, reason: 'Invalid license key format' };
  }
  if (!params.secret || params.secret.length < 16) {
    return { valid: false, reason: 'Server license secret is not configured' };
  }

  const [, encoded, providedSig] = parts;
  const expectedSig = signBody(encoded, params.secret);
  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (
    providedBuf.length !== expectedBuf.length ||
    !timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { valid: false, reason: 'License signature mismatch' };
  }

  let payload: SimpleDeckLicensePayload;
  try {
    payload = JSON.parse(fromBase64Url(encoded)) as SimpleDeckLicensePayload;
  } catch {
    return { valid: false, reason: 'Malformed license payload' };
  }

  const asOfMs = Date.parse(params.asOfDateIso.slice(0, 10));
  const expiryMs = Date.parse(payload.expiresOnIso.slice(0, 10));
  const daysRemaining = Math.floor((expiryMs - asOfMs) / (1000 * 60 * 60 * 24));

  if (Number.isNaN(expiryMs) || daysRemaining < 0) {
    return {
      valid: false,
      reason: `License expired on ${payload.expiresOnIso}`,
      payload,
      daysRemaining,
    };
  }

  if (
    params.requestedCounterCount !== undefined &&
    params.requestedCounterCount > payload.maxCounters
  ) {
    return {
      valid: false,
      reason: `Counter limit exceeded: allowed ${payload.maxCounters}, requested ${params.requestedCounterCount}`,
      payload,
      daysRemaining,
    };
  }

  return { valid: true, payload, daysRemaining };
};
