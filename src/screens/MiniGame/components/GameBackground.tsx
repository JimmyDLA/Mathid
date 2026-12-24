import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';

import { SparkleIcon } from './HudIcons';

type AmbientSpec = {
  delay: number;
  left: `${number}%`;
  size: number;
  top: `${number}%`;
};

const AMBIENT_BUBBLES: AmbientSpec[] = [
  { delay: 0, left: '8%', size: 18, top: '22%' },
  { delay: 400, left: '18%', size: 12, top: '48%' },
  { delay: 800, left: '28%', size: 22, top: '16%' },
  { delay: 200, left: '42%', size: 14, top: '34%' },
  { delay: 1100, left: '58%', size: 16, top: '20%' },
  { delay: 600, left: '72%', size: 20, top: '42%' },
  { delay: 300, left: '84%', size: 13, top: '28%' },
  { delay: 900, left: '12%', size: 15, top: '68%' },
  { delay: 500, left: '36%', size: 11, top: '74%' },
  { delay: 1300, left: '64%', size: 17, top: '70%' },
  { delay: 700, left: '90%', size: 14, top: '62%' },
  { delay: 1000, left: '50%', size: 10, top: '56%' },
];

const SPARKLES: AmbientSpec[] = [
  { delay: 0, left: '22%', size: 14, top: '18%' },
  { delay: 500, left: '76%', size: 12, top: '24%' },
  { delay: 900, left: '48%', size: 10, top: '14%' },
  { delay: 200, left: '88%', size: 13, top: '52%' },
  { delay: 700, left: '14%', size: 11, top: '58%' },
];

function AmbientBubble({ delay, left, size, top }: AmbientSpec) {
  const drift = useSharedValue(0);

  useEffect(() => {
    drift.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      ),
    );
  }, [delay, drift]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + drift.value * 0.35,
    transform: [
      { translateY: drift.value * -16 },
      { scale: 0.92 + drift.value * 0.12 },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ambient,
        { height: size, left, top, width: size },
        animatedStyle,
      ]}
    >
      <Svg height={size} width={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill="rgba(255,255,255,0.55)"
          r={size / 2 - 1}
        />
        <Circle
          cx={size * 0.38}
          cy={size * 0.34}
          fill="rgba(255,255,255,0.9)"
          r={size * 0.16}
        />
      </Svg>
    </Animated.View>
  );
}

function AmbientSparkle({ delay, left, size, top }: AmbientSpec) {
  const twinkle = useSharedValue(0);

  useEffect(() => {
    twinkle.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
        -1,
        true,
      ),
    );
  }, [delay, twinkle]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 0.25 + twinkle.value * 0.7,
    transform: [{ scale: 0.8 + twinkle.value * 0.35 }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.ambient, { left, top }, animatedStyle]}
    >
      <SparkleIcon size={size} />
    </Animated.View>
  );
}

export function GameBackground() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg
        height="100%"
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
        width="100%"
      >
        <Defs>
          <LinearGradient id="skyAqua" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0%" stopColor="#8FCBF8" />
            <Stop offset="38%" stopColor="#86D7F4" />
            <Stop offset="72%" stopColor="#8EE8DC" />
            <Stop offset="100%" stopColor="#B7F3E4" />
          </LinearGradient>
        </Defs>
        <Path d="M0 0h100v100H0z" fill="url(#skyAqua)" />
        <Ellipse
          cx="18"
          cy="108"
          fill="#C9B8F5"
          opacity={0.45}
          rx="58"
          ry="16"
        />
        <Ellipse
          cx="78"
          cy="110"
          fill="#9BE7F2"
          opacity={0.55}
          rx="62"
          ry="18"
        />
        <Path
          d="M0 86 C 18 80, 32 92, 50 86 C 68 80, 82 92, 100 85 L 100 100 L 0 100 Z"
          fill="#D8C8FA"
          opacity={0.55}
        />
        <Path
          d="M0 90 C 16 84, 34 96, 52 90 C 70 84, 84 95, 100 89 L 100 100 L 0 100 Z"
          fill="#A9EEF4"
          opacity={0.72}
        />
        <Path
          d="M0 94 C 20 89, 38 98, 56 93 C 74 88, 86 97, 100 93 L 100 100 L 0 100 Z"
          fill="#E7FBFF"
          opacity={0.88}
        />
      </Svg>
      {AMBIENT_BUBBLES.map((bubble) => (
        <AmbientBubble key={`${bubble.left}-${bubble.top}`} {...bubble} />
      ))}
      {SPARKLES.map((sparkle) => (
        <AmbientSparkle key={`${sparkle.left}-${sparkle.top}`} {...sparkle} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  ambient: {
    position: 'absolute',
  },
});
