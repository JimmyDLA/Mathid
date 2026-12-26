import type { MessengerRole } from './secretPins';

export type ConnectionStatus = 'connected' | 'connecting' | 'offline';

export type ChatMessage = {
  id: string;
  sender: MessengerRole;
  text: string;
  timestamp: number;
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
      code: string;
      message: string;
      type: 'error';
    };
