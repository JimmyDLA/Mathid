import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { WebSocket } from 'ws';

import type { ApnsSendResult, ApnsSender } from '../src/apns.ts';
import { createChatServer, MAX_MESSAGES, type ChatMessage } from '../src/chat.ts';

type JsonMap = Record<string, unknown>;

function waitForMessage(socket: WebSocket, timeoutMs = 2000): Promise<JsonMap> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('Timed out waiting for a WebSocket message'));
    }, timeoutMs);

    const onMessage = (raw: WebSocket.RawData) => {
      cleanup();
      resolve(JSON.parse(raw.toString()) as JsonMap);
    };

    const onClose = () => {
      cleanup();
      reject(new Error('Socket closed before a message arrived'));
    };

    const cleanup = () => {
      clearTimeout(timer);
      socket.off('message', onMessage);
      socket.off('close', onClose);
    };

    socket.on('message', onMessage);
    socket.on('close', onClose);
  });
}

function waitForClose(socket: WebSocket, timeoutMs = 2000): Promise<void> {
  return new Promise((resolve, reject) => {
    if (socket.readyState === WebSocket.CLOSED) {
      resolve();
      return;
    }

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('Timed out waiting for the socket to close'));
    }, timeoutMs);

    const onClose = () => {
      cleanup();
      resolve();
    };

    const cleanup = () => {
      clearTimeout(timer);
      socket.off('close', onClose);
    };

    socket.on('close', onClose);
  });
}

async function waitFor(
  predicate: () => boolean,
  timeoutMs = 1000,
): Promise<void> {
  const started = Date.now();
  while (!predicate()) {
    if (Date.now() - started > timeoutMs) {
      throw new Error('Timed out waiting for condition');
    }
    await new Promise((resolve) => {
      setTimeout(resolve, 10);
    });
  }
}

function createMockApns(
  result: ApnsSendResult = { evict: false, ok: true, status: 200 },
): ApnsSender & { tokens: string[] } {
  const tokens: string[] = [];
  return {
    configured: true,
    sendBadge: async (token: string) => {
      tokens.push(token);
      return result;
    },
    tokens,
  };
}

function openSocket(port: number): Promise<WebSocket> {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(`ws://127.0.0.1:${port}`);
    socket.once('open', () => resolve(socket));
    socket.once('error', reject);
  });
}

async function authenticate(port: number, pin: string) {
  const socket = await openSocket(port);
  const pending = waitForMessage(socket);
  socket.send(JSON.stringify({ pin, type: 'auth' }));
  const reply = await pending;
  return { reply, socket };
}

describe('mathid messenger server', () => {
  const chat = createChatServer({
    dadPin: '0405',
    daughterPin: '0504',
    host: '127.0.0.1',
    port: 0,
  });
  let port = 0;

  before(async () => {
    const listening = await chat.listen(0);
    port = listening.port;
  });

  after(async () => {
    await chat.close();
  });

  test('GET /health returns 200 OK', async () => {
    const response = await fetch(`http://127.0.0.1:${port}/health`);
    assert.equal(response.status, 200);
    assert.equal(await response.text(), 'OK');
  });

  test('authenticates Dad with DAD_PIN and returns history', async () => {
    const { reply, socket } = await authenticate(port, '0405');
    assert.equal(reply.type, 'auth_ok');
    assert.equal(reply.role, 'dad');
    assert.ok(Array.isArray(reply.history));
    socket.close();
  });

  test('authenticates Daughter with DAUGHTER_PIN', async () => {
    const { reply, socket } = await authenticate(port, '0504');
    assert.equal(reply.type, 'auth_ok');
    assert.equal(reply.role, 'daughter');
    socket.close();
  });

  test('rejects an invalid PIN and closes the socket', async () => {
    const socket = await openSocket(port);
    const pending = waitForMessage(socket);
    socket.send(JSON.stringify({ pin: '1234', type: 'auth' }));
    const reply = await pending;
    assert.equal(reply.type, 'error');
    assert.equal(reply.code, 'invalid_pin');
    await waitForClose(socket);
  });

  test('refuses unauthenticated sends and closes the socket', async () => {
    const socket = await openSocket(port);
    const pending = waitForMessage(socket);
    socket.send(JSON.stringify({ text: 'hello', type: 'message' }));
    const reply = await pending;
    assert.equal(reply.type, 'error');
    assert.equal(reply.code, 'unauthenticated');
    await waitForClose(socket);
  });

  test('broadcasts new messages to authenticated clients', async () => {
    const dad = await authenticate(port, '0405');
    const daughter = await authenticate(port, '0504');

    const dadIncoming = waitForMessage(dad.socket);
    const daughterIncoming = waitForMessage(daughter.socket);
    dad.socket.send(JSON.stringify({ text: 'Hi kiddo', type: 'message' }));

    const dadEvent = await dadIncoming;
    const daughterEvent = await daughterIncoming;
    assert.equal(dadEvent.type, 'message');
    assert.equal(daughterEvent.type, 'message');

    const dadMessage = dadEvent.message as ChatMessage;
    const daughterMessage = daughterEvent.message as ChatMessage;
    assert.equal(dadMessage.sender, 'dad');
    assert.equal(dadMessage.text, 'Hi kiddo');
    assert.equal(daughterMessage.text, 'Hi kiddo');
    assert.equal(dadMessage.id, daughterMessage.id);

    dad.socket.close();
    daughter.socket.close();
  });

  test('keeps only the latest 200 messages', async () => {
    const isolated = createChatServer({
      dadPin: '0405',
      daughterPin: '0504',
      host: '127.0.0.1',
      port: 0,
    });
    const listening = await isolated.listen(0);
    const { socket } = await authenticate(listening.port, '0405');

    for (let index = 0; index < MAX_MESSAGES + 5; index += 1) {
      const pending = waitForMessage(socket);
      socket.send(
        JSON.stringify({ text: `message-${index}`, type: 'message' }),
      );
      await pending;
    }

    const stored = isolated.getMessages();
    assert.equal(stored.length, MAX_MESSAGES);
    assert.equal(stored[0]?.text, 'message-5');
    assert.equal(stored.at(-1)?.text, `message-${MAX_MESSAGES + 4}`);

    const historyClient = await authenticate(listening.port, '0504');
    const history = historyClient.reply.history as ChatMessage[];
    assert.equal(history.length, MAX_MESSAGES);
    assert.equal(history[0]?.text, 'message-5');

    socket.close();
    historyClient.socket.close();
    await isolated.close();
  });

  test('lets Dad reset the conversation and broadcasts the wipe', async () => {
    const isolated = createChatServer({
      dadPin: '0405',
      daughterPin: '0504',
      host: '127.0.0.1',
      port: 0,
    });
    const listening = await isolated.listen(0);
    const dad = await authenticate(listening.port, '0405');
    const daughter = await authenticate(listening.port, '0504');

    const dadMessage = waitForMessage(dad.socket);
    const daughterMessage = waitForMessage(daughter.socket);
    dad.socket.send(JSON.stringify({ text: 'Keep this?', type: 'message' }));
    await dadMessage;
    await daughterMessage;
    assert.equal(isolated.getMessages().length, 1);

    const dadReset = waitForMessage(dad.socket);
    const daughterReset = waitForMessage(daughter.socket);
    dad.socket.send(JSON.stringify({ type: 'reset' }));

    const dadEvent = await dadReset;
    const daughterEvent = await daughterReset;
    assert.equal(dadEvent.type, 'reset');
    assert.equal(daughterEvent.type, 'reset');
    assert.equal(isolated.getMessages().length, 0);

    const later = await authenticate(listening.port, '0504');
    assert.deepEqual(later.reply.history, []);

    dad.socket.close();
    daughter.socket.close();
    later.socket.close();
    await isolated.close();
  });

  test('rejects a Daughter reset and leaves history intact', async () => {
    const isolated = createChatServer({
      dadPin: '0405',
      daughterPin: '0504',
      host: '127.0.0.1',
      port: 0,
    });
    const listening = await isolated.listen(0);
    const dad = await authenticate(listening.port, '0405');
    const daughter = await authenticate(listening.port, '0504');

    const dadMessage = waitForMessage(dad.socket);
    const daughterMessage = waitForMessage(daughter.socket);
    dad.socket.send(JSON.stringify({ text: 'Stay here', type: 'message' }));
    await dadMessage;
    await daughterMessage;

    const forbidden = waitForMessage(daughter.socket);
    daughter.socket.send(JSON.stringify({ type: 'reset' }));
    const reply = await forbidden;
    assert.equal(reply.type, 'error');
    assert.equal(reply.code, 'forbidden');
    assert.equal(isolated.getMessages().length, 1);
    assert.equal(isolated.getMessages()[0]?.text, 'Stay here');

    const later = await authenticate(listening.port, '0405');
    const history = later.reply.history as ChatMessage[];
    assert.equal(history.length, 1);
    assert.equal(history[0]?.text, 'Stay here');

    dad.socket.close();
    daughter.socket.close();
    later.socket.close();
    await isolated.close();
  });
});

describe('badge-only push notifications', () => {
  const daughterToken = 'ab'.repeat(32);
  const dadToken = 'cd'.repeat(32);

  test('stores a register_push token for an authenticated role', async () => {
    const apns = createMockApns();
    const isolated = createChatServer({
      apnsSender: apns,
      dadPin: '0405',
      daughterPin: '0504',
      host: '127.0.0.1',
      port: 0,
    });
    const listening = await isolated.listen(0);
    const daughter = await authenticate(listening.port, '0504');

    daughter.socket.send(
      JSON.stringify({ token: daughterToken.toUpperCase(), type: 'register_push' }),
    );
    await waitFor(() => isolated.getPushToken('daughter') === daughterToken);
    assert.equal(isolated.getPushToken('daughter'), daughterToken);

    daughter.socket.close();
    await isolated.close();
  });

  test('sends a badge push when the recipient is offline', async () => {
    const apns = createMockApns();
    const isolated = createChatServer({
      apnsSender: apns,
      dadPin: '0405',
      daughterPin: '0504',
      host: '127.0.0.1',
      port: 0,
    });
    const listening = await isolated.listen(0);
    const daughter = await authenticate(listening.port, '0504');
    daughter.socket.send(
      JSON.stringify({ token: daughterToken, type: 'register_push' }),
    );
    await waitFor(() => isolated.getPushToken('daughter') === daughterToken);
    daughter.socket.close();
    await waitForClose(daughter.socket);

    const dad = await authenticate(listening.port, '0405');
    const dadIncoming = waitForMessage(dad.socket);
    dad.socket.send(JSON.stringify({ text: 'Dinner soon', type: 'message' }));
    const event = await dadIncoming;
    assert.equal(event.type, 'message');

    await waitFor(() => apns.tokens.length === 1);
    assert.deepEqual(apns.tokens, [daughterToken]);

    dad.socket.close();
    await isolated.close();
  });

  test('skips the badge push when the recipient is connected', async () => {
    const apns = createMockApns();
    const isolated = createChatServer({
      apnsSender: apns,
      dadPin: '0405',
      daughterPin: '0504',
      host: '127.0.0.1',
      port: 0,
    });
    const listening = await isolated.listen(0);
    const dad = await authenticate(listening.port, '0405');
    const daughter = await authenticate(listening.port, '0504');
    daughter.socket.send(
      JSON.stringify({ token: daughterToken, type: 'register_push' }),
    );
    await waitFor(() => isolated.getPushToken('daughter') === daughterToken);

    const dadIncoming = waitForMessage(dad.socket);
    const daughterIncoming = waitForMessage(daughter.socket);
    dad.socket.send(JSON.stringify({ text: 'You there?', type: 'message' }));
    await dadIncoming;
    await daughterIncoming;
    await new Promise((resolve) => {
      setTimeout(resolve, 50);
    });
    assert.deepEqual(apns.tokens, []);

    dad.socket.close();
    daughter.socket.close();
    await isolated.close();
  });

  test('delivers chat normally when APNs is unconfigured', async () => {
    const isolated = createChatServer({
      apnsSender: {
        configured: false,
        sendBadge: async () => ({
          evict: false,
          ok: false,
          reason: 'unconfigured',
        }),
      },
      dadPin: '0405',
      daughterPin: '0504',
      host: '127.0.0.1',
      port: 0,
    });
    const listening = await isolated.listen(0);
    const daughter = await authenticate(listening.port, '0504');
    daughter.socket.send(
      JSON.stringify({ token: daughterToken, type: 'register_push' }),
    );
    await waitFor(() => isolated.getPushToken('daughter') === daughterToken);
    daughter.socket.close();
    await waitForClose(daughter.socket);

    const dad = await authenticate(listening.port, '0405');
    const dadIncoming = waitForMessage(dad.socket);
    dad.socket.send(JSON.stringify({ text: 'Still delivered', type: 'message' }));
    const event = await dadIncoming;
    assert.equal(event.type, 'message');
    assert.equal((event.message as ChatMessage).text, 'Still delivered');

    dad.socket.close();
    await isolated.close();
  });

  test('evicts a stale token after APNs reports Unregistered', async () => {
    const apns = createMockApns({
      evict: true,
      ok: false,
      reason: 'Unregistered',
      status: 410,
    });
    const isolated = createChatServer({
      apnsSender: apns,
      dadPin: '0405',
      daughterPin: '0504',
      host: '127.0.0.1',
      port: 0,
    });
    const listening = await isolated.listen(0);
    const daughter = await authenticate(listening.port, '0504');
    daughter.socket.send(
      JSON.stringify({ token: daughterToken, type: 'register_push' }),
    );
    await waitFor(() => isolated.getPushToken('daughter') === daughterToken);
    daughter.socket.close();
    await waitForClose(daughter.socket);

    const dad = await authenticate(listening.port, '0405');
    const first = waitForMessage(dad.socket);
    dad.socket.send(JSON.stringify({ text: 'First', type: 'message' }));
    await first;
    await waitFor(() => isolated.getPushToken('daughter') === undefined);
    assert.equal(apns.tokens.length, 1);

    const second = waitForMessage(dad.socket);
    dad.socket.send(JSON.stringify({ text: 'Second', type: 'message' }));
    await second;
    await new Promise((resolve) => {
      setTimeout(resolve, 50);
    });
    assert.equal(apns.tokens.length, 1);

    dad.socket.close();
    await isolated.close();
  });

  test('evicts a stale token after APNs reports BadDeviceToken', async () => {
    const apns = createMockApns({
      evict: true,
      ok: false,
      reason: 'BadDeviceToken',
      status: 400,
    });
    const isolated = createChatServer({
      apnsSender: apns,
      dadPin: '0405',
      daughterPin: '0504',
      host: '127.0.0.1',
      port: 0,
    });
    const listening = await isolated.listen(0);
    const dad = await authenticate(listening.port, '0405');
    dad.socket.send(JSON.stringify({ token: dadToken, type: 'register_push' }));
    await waitFor(() => isolated.getPushToken('dad') === dadToken);
    dad.socket.close();
    await waitForClose(dad.socket);

    const daughter = await authenticate(listening.port, '0504');
    const incoming = waitForMessage(daughter.socket);
    daughter.socket.send(
      JSON.stringify({ text: 'Hi Dad', type: 'message' }),
    );
    await incoming;
    await waitFor(() => isolated.getPushToken('dad') === undefined);
    assert.deepEqual(apns.tokens, [dadToken]);

    daughter.socket.close();
    await isolated.close();
  });
});
