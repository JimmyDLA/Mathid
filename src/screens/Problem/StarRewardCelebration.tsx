import { useEffect } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '@/theme/color';
import { roundedText } from '@/theme/playful';

import { StarIcon } from '@/components/atoms';

import { STAR_REWARD_COUNT_MS } from './starRewards';

type Props = {
  earnedStars: number;
  fromTotal: number;
  onCount: (value: number) => void;
  onDone: () => void;
  targetX: number;
  targetY: number;
};

const FLYING_STARS = [
  { delay: 80, dx: -36, dy: 18, size: 22 },
  { delay: 140, dx: 28, dy: 8, size: 18 },
  { delay: 200, dx: -12, dy: 42, size: 26 },
  { delay: 260, dx: 44, dy: 30, size: 20 },
  { delay: 320, dx: 6, dy: -8, size: 24 },
  { delay: 380, dx: -48, dy: 4, size: 16 },
];

export function StarRewardCelebration({
  earnedStars,
  fromTotal,
  onCount,
  onDone,
  targetX,
  targetY,
}: Props) {
  const { height, width } = useWindowDimensions();
  const banner = useSharedValue(0);
  const count = useSharedValue(fromTotal);
  const originX = width / 2;
  const originY = height * 0.42;

  useEffect(() => {
    banner.value = withSequence(
      withTiming(1, { duration: 280, easing: Easing.out(Easing.back(1.4)) }),
      withDelay(STAR_REWARD_COUNT_MS, withTiming(0, { duration: 240 })),
    );

    count.value = withTiming(
      fromTotal + earnedStars,
      { duration: STAR_REWARD_COUNT_MS, easing: Easing.out(Easing.cubic) },
      (finished) => {
        if (finished) {
          runOnJS(onDone)();
        }
      },
    );
  }, [banner, count, earnedStars, fromTotal, onDone]);

  useAnimatedReaction(
    () => Math.round(count.value),
    (current, previous) => {
      if (current !== previous) {
        runOnJS(onCount)(current);
      }
    },
    [onCount],
  );

  const bannerStyle = useAnimatedStyle(() => ({
    opacity: banner.value,
    transform: [
      { translateY: (1 - banner.value) * 18 },
      { scale: 0.86 + banner.value * 0.14 },
    ],
  }));

  return (
    <View
      pointerEvents="none"
      style={styles.overlay}
      testID="star-reward-celebration"
    >
      <Animated.View style={[styles.banner, bannerStyle]}>
        <StarIcon color={colors.starText} filled size={28} />
        <Text
          style={[roundedText, styles.bannerText]}
          testID="star-reward-banner"
        >
          +{earnedStars} ★
        </Text>
      </Animated.View>
      {FLYING_STARS.map((star) => (
        <FlyingStar
          delay={star.delay}
          dx={star.dx}
          dy={star.dy}
          key={`${star.delay}-${star.size}`}
          originX={originX}
          originY={originY}
          size={star.size}
          targetX={targetX}
          targetY={targetY}
        />
      ))}
    </View>
  );
}

function FlyingStar({
  delay,
  dx,
  dy,
  originX,
  originY,
  size,
  targetX,
  targetY,
}: {
  delay: number;
  dx: number;
  dy: number;
  originX: number;
  originY: number;
  size: number;
  targetX: number;
  targetY: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withTiming(1, { duration: 720, easing: Easing.inOut(Easing.cubic) }),
    );
  }, [delay, progress]);

  const style = useAnimatedStyle(() => {
    const travelX = targetX - originX;
    const travelY = targetY - originY;
    const arc = 24 * Math.sin(progress.value * Math.PI);
    return {
      opacity: progress.value < 0.85 ? 1 : 1 - (progress.value - 0.85) / 0.15,
      transform: [
        { translateX: originX + dx + travelX * progress.value - size / 2 },
        {
          translateY: originY + dy + travelY * progress.value - size / 2 - arc,
        },
        { scale: 1.15 - progress.value * 0.35 },
        { rotate: `${progress.value * 28}deg` },
      ],
    };
  });

  return (
    <Animated.View style={[styles.flyingStar, style]}>
      <StarIcon color={colors.starLip} filled size={size} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.starFace,
    borderColor: colors.starLip,
    borderRadius: 28,
    borderWidth: 3,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 12,
    top: '38%',
  },
  bannerText: {
    color: colors.starText,
    fontSize: 32,
    fontWeight: '800',
  },
  flyingStar: {
    left: 0,
    position: 'absolute',
    top: 0,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 8,
  },
});
