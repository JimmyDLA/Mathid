import type { BubblePalette, TimerTone } from './constants';

import {
  BUBBLE_PALETTES,
  MAX_BUBBLE_NUMBER,
  MIN_BUBBLE_NUMBER,
  TABLET_MIN_WIDTH,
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
      bubbleSize: Math.round(Math.min(136, Math.max(112, width * 0.145))),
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
    .slice(-3)
    .filter((value) => value === target).length;

  if (recentTargets === 0 || random() < 0.4) {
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
  const minLeft = edge;
  const maxLeft = Math.max(minLeft, width - bubbleSize - edge);
  const minGap = bubbleSize * 0.78;
  const span = Math.max(1, maxLeft - minLeft);

  for (let attempt = 0; attempt < 14; attempt += 1) {
    const candidate = minLeft + random() * span;
    const overlaps = occupiedLefts.some(
      (left) => Math.abs(left - candidate) < minGap,
    );
    if (!overlaps) {
      return candidate;
    }
  }

  let bestLeft = minLeft;
  let bestDistance = -1;
  const slots = 8;
  for (let slot = 0; slot <= slots; slot += 1) {
    const candidate = minLeft + (span * slot) / slots;
    const nearest = occupiedLefts.reduce((closest, left) => {
      return Math.min(closest, Math.abs(left - candidate));
    }, Number.POSITIVE_INFINITY);
    if (nearest > bestDistance) {
      bestDistance = nearest;
      bestLeft = candidate;
    }
  }

  return bestLeft;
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
