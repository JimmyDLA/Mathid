import {
  estimatePracticeContentHeight,
  getPracticeLayout,
} from './practiceLayout';

describe('practice layout', () => {
  test('keeps the existing iPhone keypad and card sizes', () => {
    const compact = getPracticeLayout(390, 844);
    expect(compact.isTablet).toBe(false);
    expect(compact.isCompact).toBe(true);
    expect(compact.keySize).toBe(70);
    expect(compact.keyGap).toBe(12);
    expect(compact.numberFontSize).toBe(68);
    expect(compact.cardWidth).toBe(350);
    expect(compact.paddingBottom).toBe(10);

    const regular = getPracticeLayout(430, 932);
    expect(regular.isTablet).toBe(false);
    expect(regular.isCompact).toBe(false);
    expect(regular.keySize).toBe(78);
    expect(regular.keyGap).toBe(14);
    expect(regular.numberFontSize).toBe(80);
    expect(regular.cardWidth).toBe(360);
  });

  test('keeps preferred tablet sizes when the screen is tall enough', () => {
    const layout = getPracticeLayout(1024, 1366, { bottom: 20, top: 24 });

    expect(layout.isTablet).toBe(true);
    expect(layout.scale).toBe(1);
    expect(layout.keySize).toBe(108);
    expect(layout.keyGap).toBe(22);
    expect(layout.numberFontSize).toBe(108);
    expect(layout.cardWidth).toBe(520);
    expect(layout.estimatedContentHeight).toBeLessThanOrEqual(1366 - 24 - 20);
  });

  test('fits the 4:3 iPad practice layout inside the safe area', () => {
    const insets = { bottom: 0, top: 20 };
    const layout = getPracticeLayout(810, 1080, insets);
    const availableHeight = 1080 - insets.top - insets.bottom;

    expect(layout.isTablet).toBe(true);
    expect(layout.scale).toBeLessThan(1);
    expect(layout.keySize).toBeGreaterThanOrEqual(72);
    expect(layout.paddingBottom).toBeGreaterThanOrEqual(16);
    expect(estimatePracticeContentHeight(layout)).toBeLessThanOrEqual(
      availableHeight,
    );
    expect(layout.estimatedContentHeight).toBeLessThanOrEqual(availableHeight);
  });

  test('fits 11-inch iPad portrait without clipping the keypad', () => {
    const insets = { bottom: 20, top: 24 };
    const layout = getPracticeLayout(820, 1180, insets);
    const availableHeight = 1180 - insets.top - insets.bottom;

    expect(layout.isTablet).toBe(true);
    expect(layout.keySize).toBeGreaterThanOrEqual(72);
    expect(layout.estimatedContentHeight).toBeLessThanOrEqual(availableHeight);
  });

  test('fits a tall iPhone practice layout inside the safe area', () => {
    const insets = { bottom: 34, top: 62 };
    const layout = getPracticeLayout(402, 874, insets);
    const availableHeight = 874 - insets.top - insets.bottom;

    expect(layout.isTablet).toBe(false);
    expect(layout.keySize).toBeGreaterThanOrEqual(64);
    expect(layout.estimatedContentHeight).toBeLessThanOrEqual(availableHeight);
  });
});
