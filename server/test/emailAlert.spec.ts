import assert from 'node:assert/strict';
import { afterEach, describe, test } from 'node:test';

import {
  ALERT_SUBJECT,
  buildAlertBody,
  createEmailAlertSender,
  DEFAULT_ALERT_EMAIL_FROM,
  DEFAULT_ALERT_EMAIL_TO,
  readEmailAlertConfig,
  resetEmailAlertStartupLogForTests,
  truncateAlertText,
} from '../src/emailAlert.ts';

describe('email alerts', () => {
  afterEach(() => {
    resetEmailAlertStartupLogForTests();
  });

  test('defaults recipient and from address when only the API key is set', () => {
    const config = readEmailAlertConfig({ RESEND_API_KEY: 're_test_key' });
    assert.ok(config);
    assert.equal(config.to, DEFAULT_ALERT_EMAIL_TO);
    assert.equal(config.from, DEFAULT_ALERT_EMAIL_FROM);
    assert.equal(DEFAULT_ALERT_EMAIL_TO, '9175586221@tmomail.net');
  });

  test('truncates long daughter messages for SMS-sized email', () => {
    const long = 'a'.repeat(150);
    assert.equal(truncateAlertText('short'), 'short');
    assert.equal(truncateAlertText(long).length, 120);
    assert.equal(buildAlertBody('Hi Dad'), 'New message: Hi Dad');
    assert.match(buildAlertBody(long), /^New message: a+…$/);
  });

  test('no-ops when RESEND_API_KEY is unset', async () => {
    const sender = createEmailAlertSender({});
    assert.equal(sender.configured, false);
    const result = await sender.sendDaughterMessage('Hi');
    assert.equal(result.ok, false);
    assert.equal(result.reason, 'unconfigured');
  });

  test('posts a plain-text Resend email without throwing on HTTP failure', async () => {
    const calls: Array<{ body: string; headers: Record<string, string> }> = [];
    const sender = createEmailAlertSender(
      {
        ALERT_EMAIL_FROM: 'Mathid <alerts@example.com>',
        ALERT_EMAIL_TO: 'alerts@example.com',
        RESEND_API_KEY: 're_test_key',
      },
      async (_url, init) => {
        calls.push({ body: init.body, headers: init.headers });
        return { ok: false, status: 401 };
      },
    );

    const result = await sender.sendDaughterMessage('Hello from school');
    assert.equal(sender.configured, true);
    assert.equal(result.ok, false);
    assert.equal(result.status, 401);
    assert.equal(calls.length, 1);
    const payload = JSON.parse(calls[0]?.body ?? '{}') as {
      from: string;
      subject: string;
      text: string;
      to: string[];
    };
    assert.equal(payload.subject, ALERT_SUBJECT);
    assert.equal(payload.text, 'New message: Hello from school');
    assert.deepEqual(payload.to, ['alerts@example.com']);
    assert.equal(payload.from, 'Mathid <alerts@example.com>');
    assert.equal(calls[0]?.headers.Authorization, 'Bearer re_test_key');
  });
});
