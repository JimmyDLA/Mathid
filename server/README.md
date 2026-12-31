# Mathid messenger server

Lightweight in-memory WebSocket chat for the hidden two-person messenger. Messages live in memory only: the latest 200 are kept, and everything is wiped on restart or redeploy.

## Local development

```bash
cd server
npm install
npm test
npm run build
npm start
```

The server listens on `process.env.PORT` or `8080`. `GET /health` returns `200 OK` for Railway health checks.

Default PINs:

- `DAD_PIN` → `0405` (sender `dad`)
- `DAUGHTER_PIN` → `0504` (sender `daughter`)

## Railway deployment

1. Create a new Railway service from this GitHub repo.
2. Set **Root Directory** to `server`.
3. Add environment variables:
   - `DAD_PIN` — 4-digit PIN for Dad (defaults to `0405` if unset)
   - `DAUGHTER_PIN` — 4-digit PIN for Daughter (defaults to `0504` if unset)
   - Optional APNs variables listed below, if you want badge-only push when the other person is offline
   - Optional email-alert variables listed below, if you want an SMS-sized email when Daughter sends a message
4. Deploy. Railway provides `PORT` automatically.
5. Confirm `https://<your-service>.up.railway.app/health` returns `OK`.
6. Copy the public WebSocket URL (`wss://<your-service>.up.railway.app`) into `src/config/messenger.ts` in the Mathid app.

Railway uses the `build` and `start` scripts in this folder (`tsc`, then `node dist/index.js`).

## Protocol

1. Connect to the WebSocket URL.
2. Send `{ "type": "auth", "pin": "0405" }`.
3. On success the server replies with `{ "type": "auth_ok", "role": "dad" | "daughter", "history": [...] }` and later `{ "type": "message", "message": { ... } }` broadcasts. Each stored message includes `status`: `sent`, `delivered`, or `read`.
4. Invalid PINs and unauthenticated sends receive `{ "type": "error", ... }` and the socket is closed.
5. Authenticated clients send `{ "type": "message", "text": "Hello" }`. New messages start as `sent`.
6. The recipient may send `{ "type": "delivered", "id": "<message id>" }` or `{ "type": "read", "id": "<message id>" }`. `upToId` is also accepted and updates every incoming message through that id. Only the recipient role can ack a message, status only moves forward (`sent` → `delivered` → `read`), and the server broadcasts `{ "type": "status", "updates": [{ "id", "status" }] }` so the sender's ticks update live. A sender acking their own message receives `{ "type": "error", "code": "forbidden" }`.
7. Dad can send `{ "type": "reset" }` to empty the conversation. The server broadcasts `{ "type": "reset" }` to every authenticated client. Daughter reset requests receive `{ "type": "error", "code": "forbidden" }` and history is left unchanged.
8. After authenticating, a client may send `{ "type": "register_push", "token": "<hex APNs token>" }`. The server keeps the latest token per role in memory.

## Badge-only APNs push

When one person sends a message and the other role has no authenticated WebSocket connection, the server sends a silent badge update: `{ "aps": { "badge": 1 } }` with no alert, sound, or preview text.

1. In [Apple Developer](https://developer.apple.com/account/resources/authkeys/list), create an APNs Auth Key and download the `.p8` file. Note the **Key ID** and your **Team ID**.
2. Enable the Push Notifications capability on the `tcm.app.mathid` App ID.
3. Set these Railway environment variables:
   - `APNS_KEY_ID` — 10-character key ID from the `.p8` key
   - `APNS_TEAM_ID` — Apple Developer Team ID
   - `APNS_BUNDLE_ID` — optional, defaults to `tcm.app.mathid`
   - `APNS_PRIVATE_KEY` — contents of the `.p8` file. Paste the multiline PEM, or a single-line value with `\n` escapes
   - `APNS_USE_SANDBOX` — set to `"true"` for development/sandbox (`api.sandbox.push.apple.com`). Any other value uses production (`api.push.apple.com`)
4. If `APNS_KEY_ID`, `APNS_TEAM_ID`, or `APNS_PRIVATE_KEY` is missing, the server logs once at startup and skips push delivery. Chat continues to work.
5. Tokens that APNs reports as `410 Unregistered` or `BadDeviceToken` are dropped until the device registers again.

## Daughter message email alerts

When the server stores a message from Daughter, it sends a short plain-text email through the [Resend HTTP API](https://resend.com/docs/api-reference/emails/send-email). The default recipient is a T-Mobile email-to-SMS gateway, so the subject is `Mathid` and the body is `New message: <text truncated to 120 chars>`. Dad's messages never trigger email. Delivery is fire-and-forget: a failed or missing email never blocks chat.

1. Create a [Resend](https://resend.com) account and API key. The default from-address `Mathid <onboarding@resend.dev>` works for Resend's onboarding sender; after you verify a domain, set `ALERT_EMAIL_FROM` to an address on that domain.
2. Set these Railway environment variables:
   - `RESEND_API_KEY` — Resend API key. If this is unset, the server logs once at startup that email alerts are disabled and skips sending
   - `ALERT_EMAIL_TO` — optional, defaults to `9175586221@tmomail.net`
   - `ALERT_EMAIL_FROM` — optional, defaults to `Mathid <onboarding@resend.dev>`
3. Railway can block outbound SMTP, so this path uses `fetch` to `https://api.resend.com/emails` and does not add npm dependencies.
4. Success and failure are logged with the HTTP status only. The API key is never written to logs.
