import { tactileLip } from './playful';

export const TABLET_MIN_WIDTH = 768;
export const COMPACT_PHONE_MAX_HEIGHT = 860;

const CARD_LIP = 6;
const HEADER_LIP = 4;
const LINE_HEIGHT_RATIO = 1.3;
const MIN_CARD_KEYPAD_GAP = 16;
const MIN_PHONE_KEY_SIZE = 64;
const MIN_PHONE_SCALE = 0.78;
const MIN_TABLET_KEY_SIZE = 72;
const MIN_TABLET_SCALE = 0.68;

export type PracticeLayout = {
  answerFontSize: number;
  answerMinHeight: number;
  answerTextMinHeight: number;
  backButtonSize: number;
  backIconSize: number;
  badgeFontSize: number;
  badgeIconSize: number;
  badgeMinWidth: number;
  barHeight: number;
  barMarginBottom: number;
  barMarginTop: number;
  cardMarginBottom: number;
  cardPaddingBottom: number;
  cardPaddingHorizontal: number;
  cardPaddingTop: number;
  cardWidth: number;
  estimatedContentHeight: number;
  headerMarginBottom: number;
  isCompact: boolean;
  isTablet: boolean;
  keyCheckIconSize: number;
  keyDeleteIconSize: number;
  keyFontSize: number;
  keyGap: number;
  keySize: number;
  numberFontSize: number;
  numberMarginTop: number;
  operatorFontSize: number;
  operatorMarginTop: number;
  operatorPaddingLeft: number;
  paddingBottom: number;
  paddingHorizontal: number;
  paddingTop: number;
  scale: number;
};

type PracticeInsets = {
  bottom: number;
  top: number;
};

const round = (value: number) => Math.round(value);

const scaleMetric = (value: number, scale: number, minimum?: number) => {
  const scaled = round(value * scale);
  if (minimum === undefined) {
    return scaled;
  }
  return Math.max(minimum, scaled);
};

export function estimatePracticeContentHeight(layout: PracticeLayout) {
  const headerHeight =
    layout.backButtonSize + HEADER_LIP + layout.headerMarginBottom;
  const numberLine = round(layout.numberFontSize * LINE_HEIGHT_RATIO);
  const operatorLine = round(layout.operatorFontSize * LINE_HEIGHT_RATIO);
  const cardHeight =
    layout.cardPaddingTop +
    numberLine +
    operatorLine +
    layout.operatorMarginTop +
    numberLine +
    layout.numberMarginTop +
    layout.barMarginTop +
    layout.barHeight +
    layout.barMarginBottom +
    layout.answerMinHeight +
    layout.cardPaddingBottom +
    CARD_LIP +
    layout.cardMarginBottom;
  const keypadHeight = layout.keySize * 4 + tactileLip * 4 + layout.keyGap * 3;

  return (
    layout.paddingTop +
    headerHeight +
    cardHeight +
    MIN_CARD_KEYPAD_GAP +
    keypadHeight +
    layout.paddingBottom
  );
}

function phoneLayout(width: number, height: number): PracticeLayout {
  const isCompact = height < COMPACT_PHONE_MAX_HEIGHT;
  const layout: PracticeLayout = {
    answerFontSize: 32,
    answerMinHeight: 58,
    answerTextMinHeight: 38,
    backButtonSize: 48,
    backIconSize: 22,
    badgeFontSize: 20,
    badgeIconSize: 20,
    badgeMinWidth: 78,
    barHeight: 10,
    barMarginBottom: 14,
    barMarginTop: 4,
    cardMarginBottom: 14,
    cardPaddingBottom: isCompact ? 14 : 18,
    cardPaddingHorizontal: 22,
    cardPaddingTop: isCompact ? 12 : 16,
    cardWidth: Math.min(width - 40, 360),
    estimatedContentHeight: 0,
    headerMarginBottom: 12,
    isCompact,
    isTablet: false,
    keyCheckIconSize: isCompact ? 28 : 32,
    keyDeleteIconSize: isCompact ? 26 : 30,
    keyFontSize: isCompact ? 28 : 32,
    keyGap: isCompact ? 12 : 14,
    keySize: isCompact ? 70 : 78,
    numberFontSize: isCompact ? 68 : 80,
    numberMarginTop: -10,
    operatorFontSize: isCompact ? 44 : 52,
    operatorMarginTop: -6,
    operatorPaddingLeft: 18,
    paddingBottom: 10,
    paddingHorizontal: 16,
    paddingTop: 4,
    scale: 1,
  };

  return {
    ...layout,
    estimatedContentHeight: estimatePracticeContentHeight(layout),
  };
}

function tabletBaseLayout(width: number): PracticeLayout {
  const layout: PracticeLayout = {
    answerFontSize: 40,
    answerMinHeight: 72,
    answerTextMinHeight: 48,
    backButtonSize: 56,
    backIconSize: 26,
    badgeFontSize: 24,
    badgeIconSize: 24,
    badgeMinWidth: 92,
    barHeight: 12,
    barMarginBottom: 18,
    barMarginTop: 8,
    cardMarginBottom: 28,
    cardPaddingBottom: 24,
    cardPaddingHorizontal: 28,
    cardPaddingTop: 22,
    cardWidth: Math.min(width - 120, 520),
    estimatedContentHeight: 0,
    headerMarginBottom: 24,
    isCompact: false,
    isTablet: true,
    keyCheckIconSize: 38,
    keyDeleteIconSize: 36,
    keyFontSize: 40,
    keyGap: 22,
    keySize: 108,
    numberFontSize: 108,
    numberMarginTop: -12,
    operatorFontSize: 72,
    operatorMarginTop: -8,
    operatorPaddingLeft: 28,
    paddingBottom: 28,
    paddingHorizontal: 32,
    paddingTop: 12,
    scale: 1,
  };

  return {
    ...layout,
    estimatedContentHeight: estimatePracticeContentHeight(layout),
  };
}

function scaleLayout(
  base: PracticeLayout,
  scale: number,
  width: number,
): PracticeLayout {
  const isTablet = base.isTablet;
  const layout: PracticeLayout = {
    ...base,
    answerFontSize: scaleMetric(base.answerFontSize, scale, isTablet ? 28 : 26),
    answerMinHeight: scaleMetric(
      base.answerMinHeight,
      scale,
      isTablet ? 52 : 48,
    ),
    answerTextMinHeight: scaleMetric(
      base.answerTextMinHeight,
      scale,
      isTablet ? 34 : 30,
    ),
    backButtonSize: scaleMetric(base.backButtonSize, scale, 44),
    backIconSize: scaleMetric(base.backIconSize, scale, 20),
    badgeFontSize: scaleMetric(base.badgeFontSize, scale, 16),
    badgeIconSize: scaleMetric(base.badgeIconSize, scale, 16),
    badgeMinWidth: scaleMetric(base.badgeMinWidth, scale, 70),
    barHeight: scaleMetric(base.barHeight, scale, 8),
    barMarginBottom: scaleMetric(
      base.barMarginBottom,
      scale,
      isTablet ? 10 : 8,
    ),
    barMarginTop: scaleMetric(base.barMarginTop, scale, 4),
    cardMarginBottom: scaleMetric(
      base.cardMarginBottom,
      scale,
      isTablet ? 12 : 8,
    ),
    cardPaddingBottom: scaleMetric(
      base.cardPaddingBottom,
      scale,
      isTablet ? 12 : 10,
    ),
    cardPaddingHorizontal: scaleMetric(
      base.cardPaddingHorizontal,
      scale,
      isTablet ? 18 : 16,
    ),
    cardPaddingTop: scaleMetric(base.cardPaddingTop, scale, isTablet ? 12 : 10),
    cardWidth: isTablet ? Math.min(width - 80, base.cardWidth) : base.cardWidth,
    headerMarginBottom: scaleMetric(
      base.headerMarginBottom,
      scale,
      isTablet ? 10 : 8,
    ),
    keyCheckIconSize: scaleMetric(base.keyCheckIconSize, scale, 24),
    keyDeleteIconSize: scaleMetric(base.keyDeleteIconSize, scale, 22),
    keyFontSize: scaleMetric(base.keyFontSize, scale, 24),
    keyGap: scaleMetric(base.keyGap, scale, isTablet ? 10 : 8),
    keySize: scaleMetric(
      base.keySize,
      scale,
      isTablet ? MIN_TABLET_KEY_SIZE : MIN_PHONE_KEY_SIZE,
    ),
    numberFontSize: scaleMetric(base.numberFontSize, scale, isTablet ? 64 : 56),
    numberMarginTop: scaleMetric(base.numberMarginTop, scale),
    operatorFontSize: scaleMetric(
      base.operatorFontSize,
      scale,
      isTablet ? 40 : 36,
    ),
    operatorMarginTop: scaleMetric(base.operatorMarginTop, scale),
    operatorPaddingLeft: scaleMetric(
      base.operatorPaddingLeft,
      scale,
      isTablet ? 16 : 12,
    ),
    paddingBottom: scaleMetric(base.paddingBottom, scale, isTablet ? 16 : 8),
    paddingHorizontal: scaleMetric(
      base.paddingHorizontal,
      scale,
      isTablet ? 20 : 12,
    ),
    paddingTop: scaleMetric(base.paddingTop, scale, isTablet ? 8 : 2),
    scale,
  };

  return {
    ...layout,
    estimatedContentHeight: estimatePracticeContentHeight(layout),
  };
}

function fitLayout(
  base: PracticeLayout,
  width: number,
  availableHeight: number,
  minScale: number,
): PracticeLayout {
  if (base.estimatedContentHeight <= availableHeight) {
    return base;
  }

  const fittedScale = Math.max(
    minScale,
    Math.min(1, availableHeight / base.estimatedContentHeight),
  );
  let layout = scaleLayout(base, fittedScale, width);

  for (let attempt = 0; attempt < 8; attempt += 1) {
    if (layout.estimatedContentHeight <= availableHeight) {
      break;
    }
    const nextScale = Math.max(
      minScale,
      layout.scale * (availableHeight / layout.estimatedContentHeight),
    );
    if (nextScale >= layout.scale) {
      break;
    }
    layout = scaleLayout(base, nextScale, width);
  }

  return layout;
}

export function getPracticeLayout(
  width: number,
  height: number,
  insets: PracticeInsets = { bottom: 0, top: 0 },
): PracticeLayout {
  const availableHeight = height - insets.top - insets.bottom;

  if (width < TABLET_MIN_WIDTH) {
    return fitLayout(
      phoneLayout(width, height),
      width,
      availableHeight,
      MIN_PHONE_SCALE,
    );
  }

  return fitLayout(
    tabletBaseLayout(width),
    width,
    availableHeight,
    MIN_TABLET_SCALE,
  );
}
