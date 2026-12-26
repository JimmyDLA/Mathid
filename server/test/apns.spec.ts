import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { afterEach, describe, test } from 'node:test';

import {
  createApnsJwt,
  createApnsSender,
  DEFAULT_APNS_BUNDLE_ID,
  normalizePrivateKey,
  readApnsConfig,
  resetApnsStartupLogForTests,
} from '../src/apns.ts';

function generatePem() {
  const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
  return privateKey.export({ format: 'pem', type: 'pkcs8' }).toString();
}

describe('APNs sender', () => {
  afterEach(() => {
    resetApnsStartupLogForTests();
  });

  test('normalizes escaped single-line PEM values', () => {
    const pem = generatePem();
    const escaped = pem.replaceAll('\n', '\\n');
    assert.equal(normalizePrivateKey(escaped), pem.trim());
    assert.equal(normalizePrivateKey(`  ${pem}  `), pem.trim());
  });

  test('reads sandbox host and default bundle id from env', () => {
    const pem = generatePem();
    const config = readApnsConfig({
      APNS_KEY_ID: 'ABC123KEY',
      APNS_PRIVATE_KEY: pem.replaceAll('\n', '\\n'),
      APNS_TEAM_ID: 'TEAMID1234',
      APNS_USE_SANDBOX: 'true',
    });

    assert.ok(config);
    assert.equal(config.bundleId, DEFAULT_APNS_BUNDLE_ID);
    assert.equal(config.host, 'api.sandbox.push.apple.com');
    assert.equal(config.privateKey, pem.trim());
    assert.match(config.privateKey, /BEGIN PRIVATE KEY/);
  });

  test('uses production host unless APNS_USE_SANDBOX is true', () => {
    const config = readApnsConfig({
      APNS_BUNDLE_ID: 'tcm.app.mathid',
      APNS_KEY_ID: 'ABC123KEY',
      APNS_PRIVATE_KEY: generatePem(),
      APNS_TEAM_ID: 'TEAMID1234',
    });

    assert.ok(config);
    assert.equal(config.host, 'api.push.apple.com');
  });

  test('creates a three-part ES256 JWT', () => {
    const jwt = createApnsJwt({
      keyId: 'ABC123KEY',
      privateKey: generatePem(),
      teamId: 'TEAMID1234',
    });
    const parts = jwt.split('.');
    assert.equal(parts.length, 3);

    const header = JSON.parse(
      Buffer.from(parts[0] ?? '', 'base64url').toString('utf8'),
    ) as { alg: string; kid: string };
    const payload = JSON.parse(
      Buffer.from(parts[1] ?? '', 'base64url').toString('utf8'),
    ) as { iss: string; iat: number };

    assert.equal(header.alg, 'ES256');
    assert.equal(header.kid, 'ABC123KEY');
    assert.equal(payload.iss, 'TEAMID1234');
    assert.equal(typeof payload.iat, 'number');
  });

  test('no-ops when APNs env vars are missing', async () => {
    const sender = createApnsSender({});
    assert.equal(sender.configured, false);
    const result = await sender.sendBadge('aa'.repeat(32));
    assert.equal(result.ok, false);
    assert.equal(result.reason, 'unconfigured');
    assert.equal(result.evict, false);
  });
});
