import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert, AppState, Keyboard } from 'react-native';

import TestAppWrapper from '@/../__mocks__/TestAppWrapper';
import { MESSENGER_WS_URL } from '@/config/messenger';
import { clearBadge, requestBadgePermission } from '@/native/pushNotifications';

import { formatMessageTimestamp } from './formatMessageTimestamp';
import { Messenger } from './Messenger';
import { MESSENGER_IDLE_MS } from './useIdleTimeout';

jest.mock('@/native/pushNotifications', () => ({
  clearBadge: jest.fn(() => Promise.resolve()),
  requestBadgePermission: jest.fn(() => Promise.resolve('ab'.repeat(32))),
}));

const mockedClearBadge = clearBadge as jest.MockedFunction<typeof clearBadge>;
const mockedRequestBadgePermission =
  requestBadgePermission as jest.MockedFunction<typeof requestBadgePermission>;
const PUSH_TOKEN = 'ab'.repeat(32);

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

const navigationListeners: Record<string, Array<() => void>> = {
  blur: [],
  focus: [],
};

const navigation = {
  addListener: jest.fn((event: string, handler: () => void) => {
    navigationListeners[event] = navigationListeners[event] ?? [];
    navigationListeners[event]?.push(handler);
    return () => {
      navigationListeners[event] = (navigationListeners[event] ?? []).filter(
        (item) => item !== handler,
      );
    };
  }),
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
    navigation.addListener.mockClear();
    navigationListeners.blur = [];
    navigationListeners.focus = [];
    mockedClearBadge.mockClear();
    mockedRequestBadgePermission.mockClear();
    mockedRequestBadgePermission.mockResolvedValue(PUSH_TOKEN);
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

    const timestamp = new Date(2026, 1, 2, 15, 25, 0).getTime();
    act(() => {
      socket?.receive({
        history: [
          {
            id: '1',
            sender: 'daughter',
            status: 'sent',
            text: 'Hi Dad',
            timestamp,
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
    expect(screen.getByTestId('timestamp-1')).toHaveTextContent(
      formatMessageTimestamp(timestamp),
    );
    expect(screen.getByTestId('timestamp-1')).toHaveTextContent(
      '02/02/26 3:25pm',
    );
    expect(socket?.sent).toContain(
      JSON.stringify({ type: 'read', upToId: '1' }),
    );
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

  test('shows receipt ticks only on the sender own messages', () => {
    renderMessenger('0405', 'dad');
    const socket = MockWebSocket.instances[0];

    act(() => {
      socket?.open();
      socket?.receive({
        history: [
          {
            id: 'in-1',
            sender: 'daughter',
            status: 'read',
            text: 'Hi Dad',
            timestamp: Date.now(),
          },
          {
            id: 'out-1',
            sender: 'dad',
            status: 'sent',
            text: 'Hi kiddo',
            timestamp: Date.now(),
          },
        ],
        role: 'dad',
        type: 'auth_ok',
      });
    });

    expect(screen.getByTestId('receipt-sent')).toBeTruthy();
    expect(screen.queryByTestId('receipt-read')).toBeNull();

    act(() => {
      socket?.receive({
        type: 'status',
        updates: [{ id: 'out-1', status: 'delivered' }],
      });
    });
    expect(screen.getByTestId('receipt-delivered')).toBeTruthy();

    act(() => {
      socket?.receive({
        type: 'status',
        updates: [{ id: 'out-1', status: 'read' }],
      });
    });
    expect(screen.getByTestId('receipt-read')).toBeTruthy();
  });

  test('acks a live incoming message as read while the screen is open', () => {
    renderMessenger('0504', 'daughter');
    const socket = MockWebSocket.instances[0];

    act(() => {
      socket?.open();
      socket?.receive({
        history: [],
        role: 'daughter',
        type: 'auth_ok',
      });
      socket?.receive({
        message: {
          id: 'live-1',
          sender: 'dad',
          status: 'sent',
          text: 'On my way',
          timestamp: Date.now(),
        },
        type: 'message',
      });
    });

    expect(socket?.sent).toContain(
      JSON.stringify({ type: 'read', upToId: 'live-1' }),
    );
  });

  test('returns to the math game from Back', () => {
    renderMessenger();

    fireEvent.press(screen.getByTestId('messenger-back-button'));
    expect(navigation.goBack).toHaveBeenCalled();
  });

  test('goes back after 60 seconds without touch, typing, or keyboard', () => {
    renderMessenger();

    act(() => {
      jest.advanceTimersByTime(MESSENGER_IDLE_MS - 1);
    });
    expect(navigation.goBack).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });

  test('resets the idle timer on touch, typing, and keyboard show', () => {
    const keyboardListeners: Array<() => void> = [];
    const addKeyboardListener = jest
      .spyOn(Keyboard, 'addListener')
      .mockImplementation((_event, handler) => {
        keyboardListeners.push(handler as () => void);
        return { remove: jest.fn() } as never;
      });

    renderMessenger();

    act(() => {
      jest.advanceTimersByTime(30_000);
    });
    fireEvent(screen.getByTestId('messenger-screen'), 'touchStart');
    act(() => {
      jest.advanceTimersByTime(30_000);
    });
    expect(navigation.goBack).not.toHaveBeenCalled();

    fireEvent.changeText(screen.getByTestId('messenger-input'), 'hello');
    act(() => {
      jest.advanceTimersByTime(30_000);
    });
    expect(navigation.goBack).not.toHaveBeenCalled();

    act(() => {
      for (const listener of keyboardListeners) {
        listener();
      }
      jest.advanceTimersByTime(30_000);
    });
    expect(navigation.goBack).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(30_000);
    });
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
    addKeyboardListener.mockRestore();
  });

  test('does not reset the idle timer when a message arrives', () => {
    renderMessenger('0405', 'dad');
    const socket = MockWebSocket.instances[0];

    act(() => {
      socket?.open();
      socket?.receive({
        history: [],
        role: 'dad',
        type: 'auth_ok',
      });
    });

    act(() => {
      jest.advanceTimersByTime(30_000);
      socket?.receive({
        message: {
          id: 'idle-1',
          sender: 'daughter',
          status: 'sent',
          text: 'Still here?',
          timestamp: Date.now(),
        },
        type: 'message',
      });
      jest.advanceTimersByTime(30_000);
    });

    expect(screen.getByText('Still here?')).toBeTruthy();
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });

  test('pauses the idle timer when the screen loses focus or unmounts', () => {
    const view = renderMessenger();

    act(() => {
      for (const listener of navigationListeners.blur) {
        listener();
      }
    });
    act(() => {
      jest.advanceTimersByTime(MESSENGER_IDLE_MS);
    });
    expect(navigation.goBack).not.toHaveBeenCalled();

    act(() => {
      for (const listener of navigationListeners.focus) {
        listener();
      }
    });
    view.unmount();
    act(() => {
      jest.advanceTimersByTime(MESSENGER_IDLE_MS);
    });
    expect(navigation.goBack).not.toHaveBeenCalled();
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

  test('clears the badge and registers the APNs token after authentication', async () => {
    renderMessenger('0405', 'dad');
    const socket = MockWebSocket.instances[0];

    await act(async () => {
      await Promise.resolve();
    });

    expect(mockedClearBadge).toHaveBeenCalled();
    expect(mockedRequestBadgePermission).toHaveBeenCalledTimes(1);

    act(() => {
      socket?.open();
      socket?.receive({
        history: [],
        role: 'dad',
        type: 'auth_ok',
      });
    });

    expect(socket?.sent).toContain(
      JSON.stringify({ token: PUSH_TOKEN, type: 'register_push' }),
    );
  });

  test('clears the badge when a message arrives while the messenger is open', async () => {
    renderMessenger('0504', 'daughter');
    const socket = MockWebSocket.instances[0];

    await act(async () => {
      await Promise.resolve();
    });
    mockedClearBadge.mockClear();

    act(() => {
      socket?.open();
      socket?.receive({
        history: [],
        role: 'daughter',
        type: 'auth_ok',
      });
      socket?.receive({
        message: {
          id: 'push-1',
          sender: 'dad',
          text: 'On my way',
          timestamp: Date.now(),
        },
        type: 'message',
      });
    });

    expect(mockedClearBadge).toHaveBeenCalled();
    expect(screen.getByText('On my way')).toBeTruthy();
  });

  test('clears the badge when the app returns to the foreground', async () => {
    const listeners: Array<(state: string) => void> = [];
    const addEventListener = jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((_event, handler) => {
        listeners.push(handler as (state: string) => void);
        return { remove: jest.fn() };
      });

    renderMessenger();

    await act(async () => {
      await Promise.resolve();
    });
    mockedClearBadge.mockClear();

    act(() => {
      for (const listener of listeners) {
        listener('active');
      }
    });

    expect(mockedClearBadge).toHaveBeenCalled();
    addEventListener.mockRestore();
  });
});
