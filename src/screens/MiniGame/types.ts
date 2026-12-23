import type { BubblePalette } from './constants';

export type GamePhase = 'gameOver' | 'paused' | 'playing' | 'start';

export type BubbleItem = {
  id: string;
  left: number;
  number: number;
  palette: BubblePalette;
  speed: number;
};

export type PopBurstItem = {
  color: string;
  id: string;
  label: string;
  x: number;
  y: number;
};
