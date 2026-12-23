export const ROUND_SECONDS = 30;
export const MIN_BUBBLE_NUMBER = 0;
export const MAX_BUBBLE_NUMBER = 10;
export const SPAWN_INTERVAL_MS = 780;
export const MAX_ACTIVE_BUBBLES = 14;
export const INITIAL_BUBBLE_COUNT = 5;
export const TABLET_MIN_WIDTH = 768;
export const TARGET_BUBBLE_CHANCE = 0.84;

export const BUBBLE_PALETTES = [
  {
    glow: '#C9FFF6',
    id: 'mint',
    inner: '#9AF6EA',
    mid: '#3ED9C8',
    rim: '#1AA898',
  },
  {
    glow: '#D4F0FF',
    id: 'sky',
    inner: '#A9DEFF',
    mid: '#4EB4F7',
    rim: '#2A86D0',
  },
  {
    glow: '#F0E4FF',
    id: 'lavender',
    inner: '#E0C8FF',
    mid: '#B08CF5',
    rim: '#7C5AD4',
  },
  {
    glow: '#FFE6DE',
    id: 'coral',
    inner: '#FFD0C2',
    mid: '#FF8F7C',
    rim: '#E26552',
  },
  {
    glow: '#FFF6C8',
    id: 'yellow',
    inner: '#FFE99A',
    mid: '#F5C84A',
    rim: '#D9A31C',
  },
] as const;

export type BubblePalette = (typeof BUBBLE_PALETTES)[number];
export type TimerTone = 'amber' | 'coral' | 'mint';
