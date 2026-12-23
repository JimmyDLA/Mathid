import type { BubblePalette, TimerTone } from './constants';

import {
  BUBBLE_PALETTES,
  MAX_BUBBLE_NUMBER,
  MIN_BUBBLE_NUMBER,
  TABLET_MIN_WIDTH,
  TARGET_BUBBLE_CHANCE,
} from './constants';

export type GameMetrics = {
  bubbleSize: number;
  cardGap: number;
  hudCardHeight: number;
  hudPadding: number;
  isPad: boolean;
  pauseSize: number;
};

export function isTabletLayout(width: number, height: number) {
  return (
    Math.min(width, height) >= TABLET_MIN_WIDTH || width >= TABLET_MIN_WIDTH
  );
}

export function getGameMetrics(width: number, height: number): GameMetrics {
  const isPad = isTabletLayout(width, height);

  if (isPad) {
    return {
      bubbleSize: Math.round(Math.min(156, Math.max(124, width * 0.15))),
      cardGap: 16,
      hudCardHeight: 112,
      hudPadding: 28,
      isPad: true,
      pauseSize: 56,
    };
  }

  return {
    bubbleSize: Math.round(Math.min(96, Math.max(78, width * 0.22))),
    cardGap: 8,
    hudCardHeight: 86,
    hudPadding: 12,
    isPad: false,
    pauseSize: 44,
  };
}

export function randomInt(
  min: number,
  max: number,
  random: () => number = Math.random,
) {
  return Math.floor(random() * (max - min + 1)) + min;
}

export function createTarget(random: () => number = Math.random) {
  return randomInt(MIN_BUBBLE_NUMBER, MAX_BUBBLE_NUMBER, random);
}

export function pickPalette(random: () => number = Math.random): BubblePalette {
  const index = randomInt(0, BUBBLE_PALETTES.length - 1, random);
  return BUBBLE_PALETTES[index] ?? BUBBLE_PALETTES[0];
}

export function pickBubbleNumber({
  recentNumbers,
  random = Math.random,
  target,
}: {
  random?: () => number;
  recentNumbers: number[];
  target: number;
}) {
  const recentTargets = recentNumbers
    .slice(-4)
    .filter((value) => value === target).length;

  if (recentTargets === 0 || random() < TARGET_BUBBLE_CHANCE) {
    return target;
  }

  let next = randomInt(MIN_BUBBLE_NUMBER, MAX_BUBBLE_NUMBER, random);
  if (next === target) {
    next =
      (target + 1 + randomInt(0, MAX_BUBBLE_NUMBER - 1, random)) %
      (MAX_BUBBLE_NUMBER + 1);
  }
  return next;
}

export function pickSpawnLeft({
  bubbleSize,
  occupiedLefts,
  random = Math.random,
  width,
}: {
  bubbleSize: number;
  occupiedLefts: number[];
  random?: () => number;
  width: number;
}) {
  const edge = Math.max(16, Math.round(width * 0.03));
  const minGap = bubbleSize + 18;
  const stride = minGap;
  const usable = Math.max(bubbleSize, width - edge * 2);
  const laneCount = Math.max(1, Math.floor(usable / stride));
  const lanes = Array.from({ length: laneCount }, (_, index) => {
    const laneLeft = edge + index * stride;
    const maxLeft = Math.max(edge, width - bubbleSize - edge);
    return Math.min(laneLeft, maxLeft);
  });
  const freeLanes = lanes.filter((lane) =>
    occupiedLefts.every((left) => Math.abs(left - lane) >= minGap),
  );
  const choices = freeLanes.length > 0 ? freeLanes : lanes;
  const index = Math.min(
    choices.length - 1,
    Math.floor(random() * choices.length),
  );
  return choices[index] ?? edge;
}

export function nextStreak(currentStreak: number, matched: boolean) {
  return matched ? currentStreak + 1 : 0;
}

export function scorePopupLabel(streak: number) {
  return streak >= 2 ? `x${streak}!` : '+1!';
}

export function getTimerTone(
  remainingSeconds: number,
  totalSeconds: number,
): TimerTone {
  const ratio = totalSeconds <= 0 ? 0 : remainingSeconds / totalSeconds;
  if (ratio > 0.5) {
    return 'mint';
  }
  if (ratio > 0.22) {
    return 'amber';
  }
  return 'coral';
}

export function getTimerBarColor(tone: TimerTone) {
  if (tone === 'mint') {
    return '#3DDC97';
  }
  if (tone === 'amber') {
    return '#F5B942';
  }
  return '#FF7A6E';
}

export function generateId(length = 8, random: () => number = Math.random) {
  return random()
    .toString(36)
    .slice(2, length + 2)
    .padEnd(length, '0');
}
