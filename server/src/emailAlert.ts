export const DEFAULT_ALERT_EMAIL_TO = '9175586221@tmomail.net';
export const DEFAULT_ALERT_EMAIL_FROM = 'Mathid <onboarding@resend.dev>';
export const ALERT_SUBJECT = 'Mathid';
export const ALERT_TEXT_MAX = 120;
export const RESEND_EMAILS_URL = 'https://api.resend.com/emails';

export type EmailAlertResult = {
  ok: boolean;
  reason?: string;
  status?: number;
};

export type EmailAlertSender = {
  configured: boolean;
  sendDaughterMessage: (text: string) => Promise<EmailAlertResult>;
};

export type EmailAlertConfig = {
  apiKey: string;
  from: string;
  to: string;
};

type FetchLike = (
  input: string,
  init: {
    body: string;
    headers: Record<string, string>;
    method: string;
  },
) => Promise<{ ok: boolean; status: number }>;

let loggedUnconfigured = false;

export function truncateAlertText(text: string, max = ALERT_TEXT_MAX): string {
  if (text.length <= max) {
    return text;
  }
  return `${text.slice(0, Math.max(0, max - 1))}…`;
}

export function buildAlertBody(text: string): string {
  return `New message: ${truncateAlertText(text)}`;
}

export function readEmailAlertConfig(
  env: NodeJS.ProcessEnv = process.env,
): EmailAlertConfig | undefined {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return undefined;
  }

  return {
    apiKey,
    from: env.ALERT_EMAIL_FROM?.trim() || DEFAULT_ALERT_EMAIL_FROM,
    to: env.ALERT_EMAIL_TO?.trim() || DEFAULT_ALERT_EMAIL_TO,
  };
}

export function createEmailAlertSender(
  env: NodeJS.ProcessEnv = process.env,
  fetchImpl: FetchLike = fetch,
): EmailAlertSender {
  const config = readEmailAlertConfig(env);
  if (!config) {
    if (!loggedUnconfigured) {
      loggedUnconfigured = true;
      process.stdout.write(
        'Email alerts are disabled; RESEND_API_KEY is unset\n',
      );
    }
    return {
      configured: false,
      sendDaughterMessage: async () => ({ ok: false, reason: 'unconfigured' }),
    };
  }

  return {
    configured: true,
    sendDaughterMessage: async (text: string) => {
      try {
        const response = await fetchImpl(RESEND_EMAILS_URL, {
          body: JSON.stringify({
            from: config.from,
            subject: ALERT_SUBJECT,
            text: buildAlertBody(text),
            to: [config.to],
          }),
          headers: {
            Authorization: `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json',
          },
          method: 'POST',
        });
        const result: EmailAlertResult = {
          ok: response.ok,
          status: response.status,
        };
        if (response.ok) {
          process.stdout.write(
            `Email alert sent (status ${response.status})\n`,
          );
        } else {
          process.stdout.write(
            `Email alert failed (status ${response.status})\n`,
          );
        }
        return result;
      } catch {
        process.stdout.write('Email alert failed (status network_error)\n');
        return { ok: false, reason: 'network_error' };
      }
    },
  };
}

export function resetEmailAlertStartupLogForTests() {
  loggedUnconfigured = false;
}
