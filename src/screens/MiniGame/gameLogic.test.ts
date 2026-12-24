import {
  createTarget,
  getGameMetrics,
  getTimerBarColor,
  getTimerTone,
  isTabletLayout,
  nextStreak,
  pickBubbleNumber,
  pickSpawnLeft,
  scorePopupLabel,
} from './gameLogic';

describe('mini-game logic', () => {
  test('treats iPad dimensions as a tablet layout', () => {
    expect(isTabletLayout(820, 1180)).toBe(true);
    expect(isTabletLayout(1024, 1366)).toBe(true);
    expect(getGameMetrics(820, 1180).isPad).toBe(true);
    expect(getGameMetrics(820, 1180).bubbleSize).toBeGreaterThanOrEqual(124);
    expect(getGameMetrics(1024, 1366).bubbleSize).toBeGreaterThanOrEqual(148);
    expect(getGameMetrics(390, 844).isPad).toBe(false);
  });

  test('creates a target in the bubble number range', () => {
    expect(createTarget(() => 0)).toBe(0);
    expect(createTarget(() => 0.99)).toBe(10);
  });

  test('forces a target bubble when recent spawns missed it', () => {
    expect(
      pickBubbleNumber({
        random: () => 0.9,
        recentNumbers: [1, 2, 3, 4],
        target: 9,
      }),
    ).toBe(9);
  });

  test('spawns the target number about three times as often', () => {
    expect(
      pickBubbleNumber({
        random: () => 0.5,
        recentNumbers: [9, 1, 2, 3],
        target: 9,
      }),
    ).toBe(9);
    expect(
      pickBubbleNumber({
        random: () => 0.9,
        recentNumbers: [9, 1, 2, 3],
        target: 9,
      }),
    ).not.toBe(9);
  });

  test('keeps newly spawned bubbles from stacking on the same lane', () => {
    const left = pickSpawnLeft({
      bubbleSize: 120,
      occupiedLefts: [40, 200, 360],
      random: () => 0.05,
      width: 820,
    });

    expect(left).toBeGreaterThanOrEqual(16);
    expect(
      [40, 200, 360].every((occupied) => Math.abs(occupied - left) >= 138),
    ).toBe(true);
  });

  test('tracks streaks and popup labels', () => {
    expect(nextStreak(0, true)).toBe(1);
    expect(nextStreak(2, true)).toBe(3);
    expect(nextStreak(3, false)).toBe(0);
    expect(scorePopupLabel(1)).toBe('+1!');
    expect(scorePopupLabel(3)).toBe('x3!');
  });

  test('shifts the timer tone as time runs low', () => {
    expect(getTimerTone(24, 30)).toBe('mint');
    expect(getTimerTone(12, 30)).toBe('amber');
    expect(getTimerTone(4, 30)).toBe('coral');
    expect(getTimerBarColor('mint')).toBe('#3DDC97');
    expect(getTimerBarColor('amber')).toBe('#F5B942');
    expect(getTimerBarColor('coral')).toBe('#FF7A6E');
  });
});
