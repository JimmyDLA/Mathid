/**
 * WebSocket URL for the hidden messenger.
 *
 * Local development defaults to the in-memory server on port 8080.
 * After deploying `server/` to Railway, replace DEPLOYED_MESSENGER_WS_URL
 * with the service URL, for example: wss://your-app.up.railway.app
 */
const LOCAL_MESSENGER_WS_URL = 'ws://localhost:8080';
const DEPLOYED_MESSENGER_WS_URL = 'ws://localhost:8080';

export const MESSENGER_WS_URL = __DEV__
  ? LOCAL_MESSENGER_WS_URL
  : DEPLOYED_MESSENGER_WS_URL;
