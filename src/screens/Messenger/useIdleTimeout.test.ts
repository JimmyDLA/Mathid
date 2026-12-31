import { act, renderHook } from '@testing-library/react-native';

import { MESSENGER_IDLE_MS, useIdleTimeout } from './useIdleTimeout';

describe('useIdleTimeout', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('fires after 60 seconds of idle time', () => {
    const onIdle = jest.fn();
    renderHook(() => useIdleTimeout(onIdle, true));

    act(() => {
      jest.advanceTimersByTime(MESSENGER_IDLE_MS - 1);
    });
    expect(onIdle).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(onIdle).toHaveBeenCalledTimes(1);
  });

  test('resets the timer when activity is reported', () => {
    const onIdle = jest.fn();
    const { result } = renderHook(() => useIdleTimeout(onIdle, true));

    act(() => {
      jest.advanceTimersByTime(30_000);
      result.current();
      jest.advanceTimersByTime(30_000);
    });
    expect(onIdle).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(30_000);
    });
    expect(onIdle).toHaveBeenCalledTimes(1);
  });

  test('does not fire after it is disabled or unmounted', () => {
    const onIdle = jest.fn();
    const { rerender, unmount } = renderHook(
      ({ enabled }: { enabled: boolean }) => useIdleTimeout(onIdle, enabled),
      { initialProps: { enabled: true } },
    );

    rerender({ enabled: false });
    act(() => {
      jest.advanceTimersByTime(MESSENGER_IDLE_MS);
    });
    expect(onIdle).not.toHaveBeenCalled();

    rerender({ enabled: true });
    unmount();
    act(() => {
      jest.advanceTimersByTime(MESSENGER_IDLE_MS);
    });
    expect(onIdle).not.toHaveBeenCalled();
  });
});
