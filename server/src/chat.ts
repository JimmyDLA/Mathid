import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createServer, type Server } from 'node:http';
import { WebSocket, WebSocketServer, type RawData } from 'ws';

import { createApnsSender, type ApnsSender } from './apns.js';
import {
  createEmailAlertSender,
  type EmailAlertSender,
} from './emailAlert.js';

export const MAX_MESSAGES = 200;
export const MAX_TEXT_LENGTH = 1000;
export const AUTH_TIMEOUT_MS = 10_000;

export type Role = 'dad' | 'daughter';
export type MessageStatus = 'sent' | 'delivered' | 'read';

export type ChatMessage = {
  id: string;
  sender: Role;
  status: MessageStatus;
  text: string;
  timestamp: number;
};

export type StatusUpdate = {
  id: string;
  status: MessageStatus;
};

export type ChatServerOptions = {
  apnsSender?: ApnsSender;
  dadPin?: string;
  daughterPin?: string;
  emailAlertSender?: EmailAlertSender;
  host?: string;
  port?: number;
};

type ClientState = {
  authenticated: boolean;
  authTimer?: ReturnType<typeof setTimeout>;
  role?: Role;
};

const DEFAULT_DAD_PIN = '0405';
const DEFAULT_DAUGHTER_PIN = '0504';
const HEX_TOKEN = /^[0-9a-fA-F]{32,200}$/;
const STATUS_RANK: Record<MessageStatus, number> = {
  delivered: 1,
  read: 2,
  sent: 0,
};

function sendJson(socket: WebSocket, payload: unknown) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  }
}

function parseJson(raw: RawData): unknown {
  const text = typeof raw === 'string' ? raw : raw.toString('utf8');
  return JSON.parse(text) as unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function createChatServer(options: ChatServerOptions = {}) {
  const dadPin = options.dadPin ?? process.env.DAD_PIN ?? DEFAULT_DAD_PIN;
  const daughterPin =
    options.daughterPin ?? process.env.DAUGHTER_PIN ?? DEFAULT_DAUGHTER_PIN;
  const messages: ChatMessage[] = [];
  const clients = new Map<WebSocket, ClientState>();
  const pushTokens = new Map<Role, string>();
  const apnsSender = options.apnsSender ?? createApnsSender();
  const emailAlertSender = options.emailAlertSender ?? createEmailAlertSender();

  const resolveRole = (pin: string): Role | undefined => {
    if (pin === dadPin) {
      return 'dad';
    }
    if (pin === daughterPin) {
      return 'daughter';
    }
    return undefined;
  };

  const remember = (message: ChatMessage) => {
    messages.push(message);
    if (messages.length > MAX_MESSAGES) {
      messages.splice(0, messages.length - MAX_MESSAGES);
    }
  };

  const broadcast = (payload: unknown) => {
    for (const [socket, state] of clients) {
      if (state.authenticated) {
        sendJson(socket, payload);
      }
    }
  };

  const reject = (socket: WebSocket, code: string, message: string) => {
    sendJson(socket, { code, message, type: 'error' });
    socket.close(4001, message);
  };

  const otherRole = (role: Role): Role => (role === 'dad' ? 'daughter' : 'dad');

  const isRoleConnected = (role: Role) => {
    for (const state of clients.values()) {
      if (state.authenticated && state.role === role) {
        return true;
      }
    }
    return false;
  };

  const notifyOfflineRecipient = (sender: Role) => {
    const recipient = otherRole(sender);
    if (isRoleConnected(recipient)) {
      return;
    }

    const token = pushTokens.get(recipient);
    if (!token) {
      return;
    }

    void apnsSender
      .sendBadge(token)
      .then((result) => {
        if (result.evict && pushTokens.get(recipient) === token) {
          pushTokens.delete(recipient);
        }
      })
      .catch(() => {
        // Push delivery must never affect chat.
      });
  };

  const notifyDaughterMessage = (text: string) => {
    void emailAlertSender.sendDaughterMessage(text).catch(() => {
      // Email alerts must never affect chat.
    });
  };

  const applyStatus = (
    targets: ChatMessage[],
    nextStatus: MessageStatus,
  ): StatusUpdate[] => {
    const updates: StatusUpdate[] = [];
    for (const message of targets) {
      if (STATUS_RANK[nextStatus] <= STATUS_RANK[message.status]) {
        continue;
      }
      message.status = nextStatus;
      updates.push({ id: message.id, status: nextStatus });
    }
    return updates;
  };

  const resolveAckTargets = (
    role: Role,
    payload: Record<string, unknown>,
  ): ChatMessage[] | 'forbidden' | 'invalid' => {
    if (typeof payload.id === 'string') {
      const message = messages.find((item) => item.id === payload.id);
      if (!message) {
        return [];
      }
      if (message.sender === role) {
        return 'forbidden';
      }
      return [message];
    }

    if (typeof payload.upToId === 'string') {
      const index = messages.findIndex((item) => item.id === payload.upToId);
      if (index < 0) {
        return [];
      }
      return messages
        .slice(0, index + 1)
        .filter((item) => item.sender !== role);
    }

    return 'invalid';
  };

  const httpServer = createServer(
    (request: IncomingMessage, response: ServerResponse) => {
      if (request.method === 'GET' && request.url === '/health') {
        response.writeHead(200, { 'Content-Type': 'text/plain' });
        response.end('OK');
        return;
      }

      response.writeHead(404, { 'Content-Type': 'text/plain' });
      response.end('Not Found');
    },
  );

  const wss = new WebSocketServer({ server: httpServer });

  wss.on('connection', (socket) => {
    const state: ClientState = { authenticated: false };
    clients.set(socket, state);

    state.authTimer = setTimeout(() => {
      if (!state.authenticated) {
        reject(socket, 'auth_timeout', 'Authentication required');
      }
    }, AUTH_TIMEOUT_MS);

    socket.on('message', (raw) => {
      let payload: unknown;
      try {
        payload = parseJson(raw);
      } catch {
        reject(socket, 'invalid_payload', 'Expected JSON');
        return;
      }

      if (!isRecord(payload) || typeof payload.type !== 'string') {
        reject(socket, 'invalid_payload', 'Expected a typed JSON message');
        return;
      }

      if (!state.authenticated) {
        if (payload.type !== 'auth' || typeof payload.pin !== 'string') {
          reject(socket, 'unauthenticated', 'Authenticate first');
          return;
        }

        const role = resolveRole(payload.pin);
        if (!role) {
          reject(socket, 'invalid_pin', 'Invalid PIN');
          return;
        }

        if (state.authTimer) {
          clearTimeout(state.authTimer);
          state.authTimer = undefined;
        }

        state.authenticated = true;
        state.role = role;
        sendJson(socket, {
          history: messages.slice(),
          role,
          type: 'auth_ok',
        });
        return;
      }

      if (payload.type === 'register_push') {
        if (typeof payload.token !== 'string' || !HEX_TOKEN.test(payload.token)) {
          sendJson(socket, {
            code: 'invalid_payload',
            message: 'Expected a hex APNs device token',
            type: 'error',
          });
          return;
        }

        if (state.role) {
          pushTokens.set(state.role, payload.token.toLowerCase());
        }
        return;
      }

      if (payload.type === 'reset' || payload.type === 'clear') {
        if (state.role !== 'dad') {
          sendJson(socket, {
            code: 'forbidden',
            message: 'Only Dad can reset the conversation',
            type: 'error',
          });
          return;
        }

        messages.splice(0, messages.length);
        broadcast({ type: 'reset' });
        return;
      }

      if (payload.type === 'delivered' || payload.type === 'read') {
        if (!state.role) {
          return;
        }

        const targets = resolveAckTargets(state.role, payload);
        if (targets === 'invalid') {
          sendJson(socket, {
            code: 'invalid_payload',
            message: 'Expected a message id or upToId',
            type: 'error',
          });
          return;
        }
        if (targets === 'forbidden') {
          sendJson(socket, {
            code: 'forbidden',
            message: 'Only the recipient can update message status',
            type: 'error',
          });
          return;
        }

        const updates = applyStatus(targets, payload.type);
        if (updates.length > 0) {
          broadcast({ type: 'status', updates });
        }
        return;
      }

      if (payload.type !== 'message' || typeof payload.text !== 'string') {
        sendJson(socket, {
          code: 'invalid_payload',
          message: 'Expected a chat message',
          type: 'error',
        });
        return;
      }

      const text = payload.text.trim();
      if (!text) {
        sendJson(socket, {
          code: 'empty_message',
          message: 'Message cannot be empty',
          type: 'error',
        });
        return;
      }

      if (text.length > MAX_TEXT_LENGTH) {
        sendJson(socket, {
          code: 'message_too_long',
          message: 'Message is too long',
          type: 'error',
        });
        return;
      }

      const message: ChatMessage = {
        id: randomUUID(),
        sender: state.role ?? 'dad',
        status: 'sent',
        text,
        timestamp: Date.now(),
      };
      remember(message);
      broadcast({ message, type: 'message' });
      notifyOfflineRecipient(message.sender);
      if (message.sender === 'daughter') {
        notifyDaughterMessage(message.text);
      }
    });

    socket.on('close', () => {
      if (state.authTimer) {
        clearTimeout(state.authTimer);
      }
      clients.delete(socket);
    });
  });

  const listen = (port = options.port ?? Number(process.env.PORT ?? 8080)) =>
    new Promise<{ port: number; server: Server }>((resolve, rejectListen) => {
      const host = options.host ?? '0.0.0.0';
      httpServer.once('error', rejectListen);
      httpServer.listen(port, host, () => {
        httpServer.off('error', rejectListen);
        const address = httpServer.address();
        const boundPort =
          typeof address === 'object' && address ? address.port : port;
        resolve({ port: boundPort, server: httpServer });
      });
    });

  const close = () =>
    new Promise<void>((resolve, rejectClose) => {
      for (const socket of clients.keys()) {
        socket.close();
      }
      wss.close(() => {
        httpServer.close((error) => {
          if (error) {
            rejectClose(error);
            return;
          }
          resolve();
        });
      });
    });

  return {
    close,
    getMessages: () => messages.slice(),
    getPushToken: (role: Role) => pushTokens.get(role),
    httpServer,
    listen,
    wss,
  };
}
