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
4. Deploy. Railway provides `PORT` automatically.
5. Confirm `https://<your-service>.up.railway.app/health` returns `OK`.
6. Copy the public WebSocket URL (`wss://<your-service>.up.railway.app`) into `src/config/messenger.ts` in the Mathid app.

Railway uses the `build` and `start` scripts in this folder (`tsc`, then `node dist/index.js`).

## Protocol

1. Connect to the WebSocket URL.
2. Send `{ "type": "auth", "pin": "0405" }`.
3. On success the server replies with `{ "type": "auth_ok", "role": "dad" | "daughter", "history": [...] }` and later `{ "type": "message", "message": { ... } }` broadcasts.
4. Invalid PINs and unauthenticated sends receive `{ "type": "error", ... }` and the socket is closed.
5. Authenticated clients send `{ "type": "message", "text": "Hello" }`.
6. Dad can send `{ "type": "reset" }` to empty the conversation. The server broadcasts `{ "type": "reset" }` to every authenticated client. Daughter reset requests receive `{ "type": "error", "code": "forbidden" }` and history is left unchanged.
