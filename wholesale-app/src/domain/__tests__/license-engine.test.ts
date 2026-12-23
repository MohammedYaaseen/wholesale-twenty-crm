import { describe, expect, it } from 'vitest';

import {
  issueSimpleDeckLicense,
  verifySimpleDeckLicense,
} from 'src/domain/license-engine';

const SECRET = 'simpledeck-super-secret-signing-key-2026';

describe('license-engine', () => {
  it('issues and verifies valid offline HMAC license keys', () => {
    const key = issueSimpleDeckLicense(
      {
        licenseId: 'LIC-001',
        shopName: 'Sri Lakshmi Traders',
        maxCounters: 4,
        expiresOnIso: '2027-12-31',
        plan: 'STANDARD',
      },
      SECRET,
    );

    const ok = verifySimpleDeckLicense({
      licenseKey: key,
      secret: SECRET,
      asOfDateIso: '2026-12-23',
      requestedCounterCount: 3,
    });
    expect(ok.valid).toBe(true);
    expect(ok.payload?.shopName).toBe('Sri Lakshmi Traders');
    expect(ok.daysRemaining).toBeGreaterThan(360);

    const tampered = verifySimpleDeckLicense({
      licenseKey: `${key.slice(0, -2)}AA`,
      secret: SECRET,
      asOfDateIso: '2026-12-23',
    });
    expect(tampered.valid).toBe(false);
    expect(tampered.reason).toMatch(/signature/i);

    const tooManyCounters = verifySimpleDeckLicense({
      licenseKey: key,
      secret: SECRET,
      asOfDateIso: '2026-12-23',
      requestedCounterCount: 5,
    });
    expect(tooManyCounters.valid).toBe(false);
    expect(tooManyCounters.reason).toMatch(/Counter limit/);

    const expired = verifySimpleDeckLicense({
      licenseKey: key,
      secret: SECRET,
      asOfDateIso: '2028-01-01',
    });
    expect(expired.valid).toBe(false);
    expect(expired.reason).toMatch(/expired/i);
  });
});
