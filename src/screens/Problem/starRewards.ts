export const STARS_PER_MINI_GAME = 10;
export const STARS_PER_TROPHY = 10;
export const MINI_GAME_LAUNCH_DELAY_MS = 1300;
export const STAR_REWARD_COUNT_MS = 1200;
export const STAR_REWARD_START_DELAY_MS = 380;

export function trophiesForStars(stars: number) {
  return Math.floor(Math.max(0, stars) / STARS_PER_TROPHY);
}

export function shouldLaunchMiniGame({
  lastLaunchedMathStars,
  mathStars,
}: {
  lastLaunchedMathStars: number;
  mathStars: number;
}) {
  return (
    mathStars >= STARS_PER_MINI_GAME &&
    mathStars % STARS_PER_MINI_GAME === 0 &&
    mathStars > lastLaunchedMathStars
  );
}

export function applyBonusStars(currentStars: number, earnedStars: number) {
  return currentStars + Math.max(0, earnedStars);
}
