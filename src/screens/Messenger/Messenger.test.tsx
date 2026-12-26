import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';

import TestAppWrapper from '@/../__mocks__/TestAppWrapper';
import { MESSENGER_WS_URL } from '@/config/messenger';

import { Messenger } from './Messenger';

type Listener = ((event?: { data?: string }) => void) | null;

class MockWebSocket {
  static instances: MockWebSocket[] = [];
  onclose: Listener = null;
  onerror: Listener = null;
  onmessage: Listener = null;
  onopen: Listener = null;
  readyState = 0;
  sent: string[] = [];
  url: string;

  constructor(url: string) {
    this.url = url;
    MockWebSocket.instances.push(this);
  }

  close() {
    this.readyState = 3;
    this.onclose?.();
  }

  open() {
    this.readyState = 1;
    this.onopen?.();
  }

  receive(payload: unknown) {
    this.onmessage?.({ data: JSON.stringify(payload) });
  }

  send(data: string) {
    this.sent.push(data);
  }
}

const navigation = {
  goBack: jest.fn(),
};

const renderMessenger = (pin = '0405', role: 'dad' | 'daughter' = 'dad') =>
  render(
    <TestAppWrapper>
      <Messenger
        navigation={navigation as never}
        route={
          {
            key: 'messenger',
            name: 'messenger',
            params: { pin, role },
          } as never
        }
      />
    </TestAppWrapper>,
  );

describe('Messenger screen', () => {
  const originalWebSocket = global.WebSocket;

  beforeEach(() => {
    jest.useFakeTimers();
    navigation.goBack.mockClear();
    MockWebSocket.instances = [];
    global.WebSocket = MockWebSocket as unknown as typeof WebSocket;
  });

  afterEach(() => {
    global.WebSocket = originalWebSocket;
    jest.useRealTimers();
  });

  test('authenticates with the entered PIN and shows history', () => {
    renderMessenger('0405', 'dad');

    const socket = MockWebSocket.instances[0];
    expect(socket).toBeDefined();
    expect(socket?.url).toBe(MESSENGER_WS_URL);
    expect(MESSENGER_WS_URL).toBe(
      'wss://chat-server-production-95908f71.up.railway.app',
    );
    expect(screen.getByTestId('messenger-status')).toHaveTextContent(
      'Connecting',
    );

    act(() => {
      socket?.open();
    });
    expect(socket?.sent[0]).toBe(JSON.stringify({ pin: '0405', type: 'auth' }));

    act(() => {
      socket?.receive({
        history: [
          {
            id: '1',
            sender: 'daughter',
            text: 'Hi Dad',
            timestamp: Date.now(),
          },
        ],
        role: 'dad',
        type: 'auth_ok',
      });
    });

    expect(screen.getByTestId('messenger-status')).toHaveTextContent(
      'Connected',
    );
    expect(screen.getByText('Hi Dad')).toBeTruthy();
  });

  test('sends a message when connected', () => {
    renderMessenger('0504', 'daughter');
    const socket = MockWebSocket.instances[0];

    act(() => {
      socket?.open();
      socket?.receive({
        history: [],
        role: 'daughter',
        type: 'auth_ok',
      });
    });

    fireEvent.changeText(screen.getByTestId('messenger-input'), 'On my way');
    fireEvent.press(screen.getByTestId('messenger-send-button'));

    expect(socket?.sent.at(-1)).toBe(
      JSON.stringify({ text: 'On my way', type: 'message' }),
    );
  });

  test('returns to the math game from Back', () => {
    renderMessenger();

    fireEvent.press(screen.getByTestId('messenger-back-button'));
    expect(navigation.goBack).toHaveBeenCalled();
  });

  test('shows Reset only for Dad after authentication', () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(jest.fn());
    renderMessenger('0405', 'dad');
    const socket = MockWebSocket.instances[0];

    expect(screen.queryByTestId('messenger-reset-button')).toBeNull();

    act(() => {
      socket?.open();
      socket?.receive({
        history: [
          {
            id: '1',
            sender: 'daughter',
            text: 'Hi Dad',
            timestamp: Date.now(),
          },
        ],
        role: 'dad',
        type: 'auth_ok',
      });
    });

    expect(screen.getByTestId('messenger-reset-button')).toBeTruthy();

    fireEvent.press(screen.getByTestId('messenger-reset-button'));
    expect(alertSpy).toHaveBeenCalledWith(
      'Reset conversation?',
      undefined,
      expect.arrayContaining([
        expect.objectContaining({ style: 'cancel', text: 'Cancel' }),
        expect.objectContaining({ style: 'destructive', text: 'Reset' }),
      ]),
    );

    const buttons = alertSpy.mock.calls[0]?.[2];
    const resetAction = buttons?.find((button) => button.text === 'Reset');
    act(() => {
      resetAction?.onPress?.();
    });
    expect(socket?.sent.at(-1)).toBe(JSON.stringify({ type: 'reset' }));

    act(() => {
      socket?.receive({ type: 'reset' });
    });
    expect(screen.queryByText('Hi Dad')).toBeNull();
    expect(screen.getByText('No messages yet')).toBeTruthy();
    alertSpy.mockRestore();
  });

  test('hides Reset for Daughter and still clears on a reset event', () => {
    renderMessenger('0504', 'daughter');
    const socket = MockWebSocket.instances[0];

    act(() => {
      socket?.open();
      socket?.receive({
        history: [
          {
            id: '2',
            sender: 'dad',
            text: 'Hi kiddo',
            timestamp: Date.now(),
          },
        ],
        role: 'daughter',
        type: 'auth_ok',
      });
    });

    expect(screen.queryByTestId('messenger-reset-button')).toBeNull();
    expect(screen.getByText('Hi kiddo')).toBeTruthy();

    act(() => {
      socket?.receive({ type: 'reset' });
    });
    expect(screen.queryByText('Hi kiddo')).toBeNull();
    expect(screen.getByText('No messages yet')).toBeTruthy();
  });
});
