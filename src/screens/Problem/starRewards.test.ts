import {
  applyBonusStars,
  shouldLaunchMiniGame,
  trophiesForStars,
} from './starRewards';

describe('star rewards', () => {
  test('launches Bubble Pop at 10 math stars and every 10 after that', () => {
    expect(
      shouldLaunchMiniGame({ lastLaunchedMathStars: 0, mathStars: 9 }),
    ).toBe(false);
    expect(
      shouldLaunchMiniGame({ lastLaunchedMathStars: 0, mathStars: 10 }),
    ).toBe(true);
    expect(
      shouldLaunchMiniGame({ lastLaunchedMathStars: 10, mathStars: 10 }),
    ).toBe(false);
    expect(
      shouldLaunchMiniGame({ lastLaunchedMathStars: 10, mathStars: 20 }),
    ).toBe(true);
  });

  test('does not relaunch from mini-game bonus stars sitting on a milestone', () => {
    expect(
      shouldLaunchMiniGame({ lastLaunchedMathStars: 10, mathStars: 10 }),
    ).toBe(false);
    expect(applyBonusStars(10, 5)).toBe(15);
    expect(
      shouldLaunchMiniGame({ lastLaunchedMathStars: 10, mathStars: 10 }),
    ).toBe(false);
    expect(applyBonusStars(10, 10)).toBe(20);
    expect(
      shouldLaunchMiniGame({ lastLaunchedMathStars: 10, mathStars: 10 }),
    ).toBe(false);
  });

  test('awards a trophy for every 10 displayed stars', () => {
    expect(trophiesForStars(0)).toBe(0);
    expect(trophiesForStars(9)).toBe(0);
    expect(trophiesForStars(10)).toBe(1);
    expect(trophiesForStars(15)).toBe(1);
    expect(trophiesForStars(20)).toBe(2);
  });
});
