import { createPrivateKey, sign } from 'node:crypto';
import http2 from 'node:http2';

export const APNS_JWT_TTL_MS = 50 * 60 * 1000;
export const DEFAULT_APNS_BUNDLE_ID = 'tcm.app.mathid';

export type ApnsSendResult = {
  evict: boolean;
  ok: boolean;
  reason?: string;
  status?: number;
};

export type ApnsSender = {
  configured: boolean;
  sendBadge: (deviceToken: string) => Promise<ApnsSendResult>;
};

export type ApnsConfig = {
  bundleId: string;
  host: string;
  keyId: string;
  privateKey: string;
  teamId: string;
};

type JwtCache = {
  expiresAt: number;
  token: string;
};

let loggedUnconfigured = false;

export function normalizePrivateKey(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.includes('\\n')) {
    return trimmed.replaceAll('\\n', '\n').trim();
  }
  return trimmed;
}

export function readApnsConfig(
  env: NodeJS.ProcessEnv = process.env,
): ApnsConfig | undefined {
  const keyId = env.APNS_KEY_ID?.trim();
  const teamId = env.APNS_TEAM_ID?.trim();
  const privateKeyRaw = env.APNS_PRIVATE_KEY;
  if (!keyId || !teamId || !privateKeyRaw?.trim()) {
    return undefined;
  }

  return {
    bundleId: env.APNS_BUNDLE_ID?.trim() || DEFAULT_APNS_BUNDLE_ID,
    host:
      env.APNS_USE_SANDBOX === 'true'
        ? 'api.sandbox.push.apple.com'
        : 'api.push.apple.com',
    keyId,
    privateKey: normalizePrivateKey(privateKeyRaw),
    teamId,
  };
}

export function createApnsJwt(
  config: Pick<ApnsConfig, 'keyId' | 'privateKey' | 'teamId'>,
  issuedAt = Math.floor(Date.now() / 1000),
): string {
  const header = Buffer.from(
    JSON.stringify({ alg: 'ES256', kid: config.keyId }),
  ).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({ iss: config.teamId, iat: issuedAt }),
  ).toString('base64url');
  const unsigned = `${header}.${payload}`;
  const signature = sign('sha256', Buffer.from(unsigned), {
    dsaEncoding: 'ieee-p1363',
    key: createPrivateKey(config.privateKey),
  }).toString('base64url');
  return `${unsigned}.${signature}`;
}

function shouldEvict(status: number, reason?: string): boolean {
  return (
    status === 410 || reason === 'Unregistered' || reason === 'BadDeviceToken'
  );
}

function parseReason(body: string): string | undefined {
  if (!body) {
    return undefined;
  }
  try {
    const parsed = JSON.parse(body) as { reason?: unknown };
    return typeof parsed.reason === 'string' ? parsed.reason : undefined;
  } catch {
    return undefined;
  }
}

async function postBadge(
  config: ApnsConfig,
  jwt: string,
  deviceToken: string,
): Promise<ApnsSendResult> {
  const payload = JSON.stringify({ aps: { badge: 1 } });

  return new Promise((resolve) => {
    const client = http2.connect(`https://${config.host}`);
    const finish = (result: ApnsSendResult) => {
      client.close();
      resolve(result);
    };

    client.on('error', () => {
      finish({ evict: false, ok: false, reason: 'connection_error' });
    });

    const request = client.request({
      ':method': 'POST',
      ':path': `/3/device/${deviceToken}`,
      authorization: `bearer ${jwt}`,
      'apns-priority': '10',
      'apns-push-type': 'alert',
      'apns-topic': config.bundleId,
      'content-type': 'application/json',
    });

    let status = 0;
    let body = '';

    request.setEncoding('utf8');
    request.on('response', (headers) => {
      status = Number(headers[':status'] ?? 0);
    });
    request.on('data', (chunk: string) => {
      body += chunk;
    });
    request.on('error', () => {
      finish({ evict: false, ok: false, reason: 'request_error' });
    });
    request.on('end', () => {
      const reason = parseReason(body);
      finish({
        evict: shouldEvict(status, reason),
        ok: status === 200,
        reason,
        status,
      });
    });

    request.end(payload);
  });
}

export function createApnsSender(
  env: NodeJS.ProcessEnv = process.env,
): ApnsSender {
  const config = readApnsConfig(env);
  if (!config) {
    if (!loggedUnconfigured) {
      loggedUnconfigured = true;
      process.stdout.write(
        'APNs is not configured; badge push notifications are disabled\n',
      );
    }
    return {
      configured: false,
      sendBadge: async () => ({ evict: false, ok: false, reason: 'unconfigured' }),
    };
  }

  let jwtCache: JwtCache | undefined;

  const getJwt = () => {
    const now = Date.now();
    if (jwtCache && jwtCache.expiresAt > now) {
      return jwtCache.token;
    }
    const token = createApnsJwt(config);
    jwtCache = { expiresAt: now + APNS_JWT_TTL_MS, token };
    return token;
  };

  return {
    configured: true,
    sendBadge: async (deviceToken: string) => {
      try {
        return await postBadge(config, getJwt(), deviceToken);
      } catch {
        return { evict: false, ok: false, reason: 'send_failed' };
      }
    },
  };
}

export function resetApnsStartupLogForTests() {
  loggedUnconfigured = false;
}
