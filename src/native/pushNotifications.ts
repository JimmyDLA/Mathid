import { NativeModules, Platform } from 'react-native';

type MathidPushNotificationsModule = {
  clearBadge: () => Promise<void>;
  requestBadgePermission: () => Promise<null | string>;
};

function getNativeModule(): MathidPushNotificationsModule | undefined {
  return NativeModules.MathidPushNotifications as
    MathidPushNotificationsModule | undefined;
}

export async function clearBadge(): Promise<void> {
  const nativeModule = getNativeModule();
  if (Platform.OS !== 'ios' || !nativeModule?.clearBadge) {
    return;
  }

  try {
    await nativeModule.clearBadge();
  } catch {
    // Badge clearing is best-effort and must never interrupt the messenger.
  }
}

export async function requestBadgePermission(): Promise<null | string> {
  const nativeModule = getNativeModule();
  if (Platform.OS !== 'ios' || !nativeModule?.requestBadgePermission) {
    return null;
  }

  try {
    const token = await nativeModule.requestBadgePermission();
    return typeof token === 'string' && token.length > 0 ? token : null;
  } catch {
    return null;
  }
}
