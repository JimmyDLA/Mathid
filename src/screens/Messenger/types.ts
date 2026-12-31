import type { MessengerRole } from './secretPins';

export type ConnectionStatus = 'connected' | 'connecting' | 'offline';

export type MessageStatus = 'delivered' | 'read' | 'sent';

export type ChatMessage = {
  id: string;
  sender: MessengerRole;
  status?: MessageStatus;
  text: string;
  timestamp: number;
};

export type StatusUpdate = {
  id: string;
  status: MessageStatus;
};

export type ServerEvent =
  | {
      history: ChatMessage[];
      role: MessengerRole;
      type: 'auth_ok';
    }
  | {
      message: ChatMessage;
      type: 'message';
    }
  | {
      type: 'reset';
    }
  | {
      type: 'status';
      updates: StatusUpdate[];
    }
  | {
      code: string;
      message: string;
      type: 'error';
    };

export function messageStatus(message: ChatMessage): MessageStatus {
  return message.status ?? 'sent';
}

const STATUS_RANK: Record<MessageStatus, number> = {
  delivered: 1,
  read: 2,
  sent: 0,
};

export function applyStatusUpdates(
  messages: ChatMessage[],
  updates: StatusUpdate[],
): ChatMessage[] {
  if (updates.length === 0) {
    return messages;
  }

  const nextStatus = new Map(
    updates.map((update) => [update.id, update.status]),
  );
  return messages.map((message) => {
    const incoming = nextStatus.get(message.id);
    if (!incoming) {
      return message;
    }
    const current = messageStatus(message);
    if (STATUS_RANK[incoming] <= STATUS_RANK[current]) {
      return message;
    }
    return { ...message, status: incoming };
  });
}
