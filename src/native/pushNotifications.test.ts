import { NativeModules, Platform } from 'react-native';

import { clearBadge, requestBadgePermission } from './pushNotifications';

describe('pushNotifications', () => {
  const originalOS = Platform.OS;
  const originalModule = NativeModules.MathidPushNotifications;

  afterEach(() => {
    Platform.OS = originalOS;
    NativeModules.MathidPushNotifications = originalModule;
  });

  test('clears the badge through the native module on iOS', async () => {
    Platform.OS = 'ios';
    const nativeClearBadge = jest.fn(() => Promise.resolve());
    NativeModules.MathidPushNotifications = {
      clearBadge: nativeClearBadge,
      requestBadgePermission: jest.fn(),
    };

    await clearBadge();

    expect(nativeClearBadge).toHaveBeenCalledTimes(1);
  });

  test('returns the APNs token from the native module on iOS', async () => {
    Platform.OS = 'ios';
    NativeModules.MathidPushNotifications = {
      clearBadge: jest.fn(),
      requestBadgePermission: jest.fn(() => Promise.resolve('abcd1234')),
    };

    await expect(requestBadgePermission()).resolves.toBe('abcd1234');
  });

  test('returns null when APNs registration is unavailable', async () => {
    Platform.OS = 'ios';
    NativeModules.MathidPushNotifications = {
      clearBadge: jest.fn(),
      requestBadgePermission: jest.fn(() => Promise.resolve(null)),
    };

    await expect(requestBadgePermission()).resolves.toBeNull();
  });

  test('no-ops on non-iOS platforms', async () => {
    Platform.OS = 'android';
    const nativeClearBadge = jest.fn();
    const nativeRequest = jest.fn();
    NativeModules.MathidPushNotifications = {
      clearBadge: nativeClearBadge,
      requestBadgePermission: nativeRequest,
    };

    await clearBadge();
    await expect(requestBadgePermission()).resolves.toBeNull();
    expect(nativeClearBadge).not.toHaveBeenCalled();
    expect(nativeRequest).not.toHaveBeenCalled();
  });
});
