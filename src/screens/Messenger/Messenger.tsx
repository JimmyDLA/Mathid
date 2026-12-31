import type { ChatMessage, ConnectionStatus, ServerEvent } from './types';
import type { RootScreenProps } from '@/navigation/types';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  AppState,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { colors } from '@/theme/color';
import { roundedText } from '@/theme/playful';
import { Paths } from '@/navigation/paths';

import { ChevronLeftIcon } from '@/components/atoms';
import { TactilePressable } from '@/components/molecules';
import { SafeScreen } from '@/components/templates';

import { MESSENGER_WS_URL } from '@/config/messenger';
import { clearBadge, requestBadgePermission } from '@/native/pushNotifications';

import { formatMessageTimestamp } from './formatMessageTimestamp';
import { ReceiptTicks } from './ReceiptTicks';
import { applyStatusUpdates, messageStatus } from './types';
import { useIdleTimeout } from './useIdleTimeout';

const RECONNECT_BASE_MS = 1000;
const RECONNECT_MAX_MS = 8000;

const STATUS_LABEL: Record<ConnectionStatus, string> = {
  connected: 'Connected',
  connecting: 'Connecting',
  offline: 'Offline',
};

const STATUS_COLOR: Record<ConnectionStatus, string> = {
  connected: colors.easy,
  connecting: colors.starText,
  offline: colors.veryHard,
};

function parseEvent(raw: string): ServerEvent | undefined {
  try {
    return JSON.parse(raw) as ServerEvent;
  } catch {
    return undefined;
  }
}

function lastIncomingId(
  messages: ChatMessage[],
  role: ChatMessage['sender'] | undefined,
) {
  if (!role) {
    return undefined;
  }
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message && message.sender !== role) {
      return message.id;
    }
  }
  return undefined;
}

export const Messenger = ({
  navigation,
  route,
}: RootScreenProps<Paths.Messenger>) => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const pin = route.params?.pin;
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [role, setRole] = useState(route.params?.role);
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [focused, setFocused] = useState(true);
  const socketRef = useRef<WebSocket | undefined>(undefined);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const reconnectAttempt = useRef(0);
  const shouldReconnect = useRef(true);
  const connectionId = useRef(0);
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const pushTokenRef = useRef<null | string>(null);
  const authenticatedRef = useRef(false);
  const roleRef = useRef(role);
  const messagesRef = useRef(messages);
  const focusedRef = useRef(true);
  const appActiveRef = useRef(
    AppState.currentState !== 'background' &&
      AppState.currentState !== 'inactive',
  );

  roleRef.current = role;
  messagesRef.current = messages;
  focusedRef.current = focused;

  const resetIdle = useIdleTimeout(() => {
    navigation.goBack();
  }, focused);

  const clearReconnect = useCallback(() => {
    if (reconnectTimer.current) {
      clearTimeout(reconnectTimer.current);
      reconnectTimer.current = undefined;
    }
  }, []);

  const sendJson = useCallback((payload: unknown) => {
    const socket = socketRef.current;
    if (!authenticatedRef.current || !socket) {
      return;
    }
    socket.send(JSON.stringify(payload));
  }, []);

  const sendRegisterPush = useCallback(() => {
    const token = pushTokenRef.current;
    if (!token) {
      return;
    }
    sendJson({ token, type: 'register_push' });
  }, [sendJson]);

  const ackIncoming = useCallback(
    (upToId: string | undefined) => {
      if (!upToId) {
        return;
      }
      const canRead = focusedRef.current && appActiveRef.current;
      sendJson({ type: canRead ? 'read' : 'delivered', upToId });
    },
    [sendJson],
  );

  const connect = useCallback(() => {
    if (!pin) {
      return;
    }

    clearReconnect();
    authenticatedRef.current = false;
    const previous = socketRef.current;
    socketRef.current = undefined;
    previous?.close();
    setStatus('connecting');

    const id = connectionId.current + 1;
    connectionId.current = id;
    const socket = new WebSocket(MESSENGER_WS_URL);
    socketRef.current = socket;

    socket.onopen = () => {
      if (connectionId.current !== id) {
        return;
      }
      socket.send(JSON.stringify({ pin, type: 'auth' }));
    };

    socket.onmessage = (event) => {
      if (connectionId.current !== id) {
        return;
      }
      const payload = parseEvent(String(event.data));
      if (!payload) {
        return;
      }

      if (payload.type === 'auth_ok') {
        reconnectAttempt.current = 0;
        authenticatedRef.current = true;
        setRole(payload.role);
        setMessages(payload.history);
        setStatus('connected');
        sendRegisterPush();
        ackIncoming(lastIncomingId(payload.history, payload.role));
        return;
      }

      if (payload.type === 'message') {
        setMessages((current) => {
          if (current.some((item) => item.id === payload.message.id)) {
            return current;
          }
          return [...current, payload.message].slice(-200);
        });
        void clearBadge();
        if (payload.message.sender !== roleRef.current) {
          ackIncoming(payload.message.id);
        }
        return;
      }

      if (payload.type === 'status') {
        setMessages((current) => applyStatusUpdates(current, payload.updates));
        return;
      }

      if (payload.type === 'reset') {
        setMessages([]);
        return;
      }

      if (payload.type === 'error' && payload.code === 'invalid_pin') {
        shouldReconnect.current = false;
        setStatus('offline');
      }
    };

    socket.onerror = () => {
      if (connectionId.current !== id) {
        return;
      }
      setStatus('offline');
    };

    socket.onclose = () => {
      if (connectionId.current !== id) {
        return;
      }
      if (socketRef.current === socket) {
        socketRef.current = undefined;
      }
      authenticatedRef.current = false;
      if (!shouldReconnect.current) {
        setStatus('offline');
        return;
      }

      setStatus('offline');
      const delay = Math.min(
        RECONNECT_BASE_MS * 2 ** reconnectAttempt.current,
        RECONNECT_MAX_MS,
      );
      reconnectAttempt.current += 1;
      reconnectTimer.current = setTimeout(() => {
        connect();
      }, delay);
    };
  }, [ackIncoming, clearReconnect, pin, sendRegisterPush]);

  useEffect(() => {
    if (!pin) {
      navigation.goBack();
      return;
    }

    shouldReconnect.current = true;
    void clearBadge();
    void requestBadgePermission().then((token) => {
      if (!token) {
        return;
      }
      pushTokenRef.current = token;
      sendRegisterPush();
    });
    connect();

    const appState = AppState.addEventListener('change', (nextState) => {
      appActiveRef.current = nextState === 'active';
      if (nextState === 'active') {
        void clearBadge();
        ackIncoming(lastIncomingId(messagesRef.current, roleRef.current));
      }
    });

    const unsubscribeFocus = navigation.addListener('focus', () => {
      focusedRef.current = true;
      setFocused(true);
      ackIncoming(lastIncomingId(messagesRef.current, roleRef.current));
    });
    const unsubscribeBlur = navigation.addListener('blur', () => {
      focusedRef.current = false;
      setFocused(false);
    });

    return () => {
      shouldReconnect.current = false;
      connectionId.current += 1;
      authenticatedRef.current = false;
      focusedRef.current = false;
      clearReconnect();
      socketRef.current?.close();
      socketRef.current = undefined;
      appState.remove();
      unsubscribeFocus();
      unsubscribeBlur();
    };
  }, [ackIncoming, clearReconnect, connect, navigation, pin, sendRegisterPush]);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', resetIdle);
    const willShow = Keyboard.addListener('keyboardWillShow', resetIdle);
    return () => {
      show.remove();
      willShow.remove();
    };
  }, [resetIdle]);

  useEffect(() => {
    if (messages.length === 0) {
      return;
    }
    listRef.current?.scrollToEnd({ animated: true });
  }, [messages.length]);

  const sendMessage = () => {
    const text = draft.trim();
    const socket = socketRef.current;
    if (!text || status !== 'connected' || !socket) {
      return;
    }
    socket.send(JSON.stringify({ text, type: 'message' }));
    setDraft('');
  };

  const confirmReset = () => {
    Alert.alert('Reset conversation?', undefined, [
      { style: 'cancel', text: 'Cancel' },
      {
        onPress: () => {
          const socket = socketRef.current;
          if (status !== 'connected' || !socket || role !== 'dad') {
            return;
          }
          socket.send(JSON.stringify({ type: 'reset' }));
        },
        style: 'destructive',
        text: 'Reset',
      },
    ]);
  };

  const canReset = role === 'dad' && status === 'connected';

  const contentWidth = Math.min(
    width - (isTablet ? 80 : 24),
    isTablet ? 720 : 520,
  );

  return (
    <SafeScreen style={{ backgroundColor: colors.canvas }}>
      <View
        onStartShouldSetResponderCapture={() => {
          resetIdle();
          return false;
        }}
        onTouchStart={resetIdle}
        style={{ flex: 1 }}
        testID="messenger-screen"
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <View
            style={{
              alignItems: 'center',
              flex: 1,
              paddingBottom: isTablet ? 20 : 10,
              paddingHorizontal: isTablet ? 28 : 12,
              paddingTop: isTablet ? 12 : 4,
            }}
          >
            <View
              style={{
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: isTablet ? 18 : 12,
                width: contentWidth,
              }}
            >
              <TactilePressable
                accessibilityLabel="Back"
                faceStyle={{
                  alignItems: 'center',
                  backgroundColor: colors.white,
                  borderColor: colors.cardBorder,
                  borderRadius: 26,
                  borderWidth: 2,
                  height: isTablet ? 56 : 48,
                  justifyContent: 'center',
                  width: isTablet ? 56 : 48,
                }}
                lipColor={colors.backLip}
                onPress={() => navigation.goBack()}
                style={{ borderRadius: 26 }}
                testID="messenger-back-button"
              >
                <ChevronLeftIcon color={colors.ink} size={isTablet ? 26 : 22} />
              </TactilePressable>

              <View style={{ alignItems: 'center', flex: 1 }}>
                <Text
                  style={[
                    roundedText,
                    {
                      color: colors.ink,
                      fontSize: isTablet ? 28 : 22,
                      fontWeight: '800',
                    },
                  ]}
                >
                  Chat
                </Text>
                <View
                  style={{
                    alignItems: 'center',
                    flexDirection: 'row',
                    gap: 6,
                    marginTop: 4,
                  }}
                  testID="messenger-status"
                >
                  <View
                    style={{
                      backgroundColor: STATUS_COLOR[status],
                      borderRadius: 5,
                      height: 10,
                      width: 10,
                    }}
                  />
                  <Text
                    style={[
                      roundedText,
                      {
                        color: colors.medium,
                        fontSize: isTablet ? 16 : 13,
                        fontWeight: '700',
                      },
                    ]}
                  >
                    {STATUS_LABEL[status]}
                  </Text>
                </View>
              </View>

              {canReset ? (
                <TactilePressable
                  accessibilityLabel="Reset"
                  faceStyle={{
                    alignItems: 'center',
                    backgroundColor: colors.white,
                    borderColor: colors.cardBorder,
                    borderRadius: 18,
                    borderWidth: 2,
                    height: isTablet ? 56 : 48,
                    justifyContent: 'center',
                    minWidth: isTablet ? 84 : 72,
                    paddingHorizontal: 12,
                  }}
                  lipColor={colors.veryHardLip}
                  onPress={confirmReset}
                  style={{ borderRadius: 18 }}
                  testID="messenger-reset-button"
                >
                  <Text
                    style={[
                      roundedText,
                      {
                        color: colors.veryHard,
                        fontSize: isTablet ? 16 : 14,
                        fontWeight: '800',
                      },
                    ]}
                  >
                    Reset
                  </Text>
                </TactilePressable>
              ) : (
                <View style={{ width: isTablet ? 56 : 48 }} />
              )}
            </View>

            <View
              style={{
                backgroundColor: colors.cardLip,
                borderRadius: 28,
                flex: 1,
                paddingBottom: 6,
                width: contentWidth,
              }}
            >
              <View
                style={{
                  backgroundColor: colors.white,
                  borderColor: colors.cardBorder,
                  borderRadius: 28,
                  borderWidth: 2,
                  flex: 1,
                  overflow: 'hidden',
                }}
              >
                <FlatList
                  contentContainerStyle={{
                    flexGrow: 1,
                    paddingHorizontal: isTablet ? 20 : 14,
                    paddingVertical: isTablet ? 18 : 12,
                  }}
                  data={messages}
                  keyExtractor={(item) => item.id}
                  ListEmptyComponent={
                    <View
                      style={{
                        alignItems: 'center',
                        flex: 1,
                        justifyContent: 'center',
                        paddingHorizontal: 24,
                      }}
                    >
                      <Text
                        style={[
                          roundedText,
                          {
                            color: colors.keyText,
                            fontSize: isTablet ? 20 : 16,
                            fontWeight: '700',
                            textAlign: 'center',
                          },
                        ]}
                      >
                        No messages yet
                      </Text>
                    </View>
                  }
                  ref={listRef}
                  renderItem={({ item }) => {
                    const mine = item.sender === role;
                    return (
                      <View
                        style={{
                          alignItems: mine ? 'flex-end' : 'flex-start',
                          marginBottom: 10,
                        }}
                        testID={`message-${item.id}`}
                      >
                        <View
                          style={{
                            backgroundColor: mine
                              ? colors.startFace
                              : colors.answerBg,
                            borderRadius: 18,
                            maxWidth: '82%',
                            paddingHorizontal: 14,
                            paddingVertical: 10,
                          }}
                        >
                          <Text
                            style={[
                              roundedText,
                              {
                                color: mine ? colors.white : colors.ink,
                                fontSize: isTablet ? 20 : 16,
                                fontWeight: '700',
                              },
                            ]}
                          >
                            {item.text}
                          </Text>
                        </View>
                        <View
                          style={{
                            alignItems: 'center',
                            flexDirection: 'row',
                            gap: 6,
                            marginTop: 4,
                          }}
                        >
                          <Text
                            style={[
                              roundedText,
                              {
                                color: colors.medium,
                                fontSize: isTablet ? 13 : 11,
                                fontWeight: '600',
                              },
                            ]}
                            testID={`timestamp-${item.id}`}
                          >
                            {formatMessageTimestamp(item.timestamp)}
                          </Text>
                          {mine ? (
                            <ReceiptTicks status={messageStatus(item)} />
                          ) : undefined}
                        </View>
                      </View>
                    );
                  }}
                />
              </View>
            </View>

            <View
              style={{
                alignItems: 'flex-end',
                flexDirection: 'row',
                gap: 10,
                marginTop: isTablet ? 16 : 12,
                width: contentWidth,
              }}
            >
              <TextInput
                onChangeText={(text) => {
                  resetIdle();
                  setDraft(text);
                }}
                onSubmitEditing={sendMessage}
                placeholder="Message"
                placeholderTextColor={colors.keyText}
                returnKeyType="send"
                style={[
                  roundedText,
                  {
                    backgroundColor: colors.white,
                    borderColor: colors.cardBorder,
                    borderRadius: 18,
                    borderWidth: 2,
                    color: colors.ink,
                    flex: 1,
                    fontSize: isTablet ? 20 : 16,
                    fontWeight: '700',
                    minHeight: isTablet ? 56 : 48,
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                  },
                ]}
                testID="messenger-input"
                value={draft}
              />
              <TactilePressable
                accessibilityLabel="Send"
                disabled={!draft.trim() || status !== 'connected'}
                faceStyle={{
                  alignItems: 'center',
                  backgroundColor: colors.startFace,
                  borderColor: colors.startLip,
                  borderRadius: 18,
                  borderWidth: 2,
                  height: isTablet ? 56 : 48,
                  justifyContent: 'center',
                  paddingHorizontal: 18,
                }}
                lipColor={colors.startLip}
                onPress={sendMessage}
                style={{ borderRadius: 18 }}
                testID="messenger-send-button"
              >
                <Text
                  style={[
                    roundedText,
                    {
                      color: colors.white,
                      fontSize: isTablet ? 18 : 16,
                      fontWeight: '800',
                    },
                  ]}
                >
                  Send
                </Text>
              </TactilePressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </SafeScreen>
  );
};
