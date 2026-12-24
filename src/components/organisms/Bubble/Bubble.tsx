import type { BubblePalette } from '@/screens/MiniGame/constants';

import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  RadialGradient,
  Stop,
} from 'react-native-svg';

type BubbleProps = {
  id: string;
  left: number;
  number: number;
  onFloatAway: (id: string) => void;
  onPress: (id: string, pageX: number, pageY: number) => void;
  palette: BubblePalette;
  paused: boolean;
  size: number;
  speed: number;
  travelDistance: number;
  wobbleToken: number;
};

export const Bubble = ({
  id,
  left,
  number,
  onFloatAway,
  onPress,
  palette,
  paused,
  size,
  speed,
  travelDistance,
  wobbleToken,
}: BubbleProps) => {
  const progress = useSharedValue(0);
  const wobble = useSharedValue(0);
  const pressScale = useSharedValue(1);

  useEffect(() => {
    if (paused) {
      cancelAnimation(progress);
      return;
    }

    const remaining = Math.max(0.001, 1 - progress.value);
    progress.value = withTiming(
      1,
      { duration: speed * remaining, easing: Easing.linear },
      (finished) => {
        if (finished) {
          runOnJS(onFloatAway)(id);
        }
      },
    );
  }, [id, onFloatAway, paused, progress, speed]);

  useEffect(() => {
    if (wobbleToken === 0) {
      return;
    }

    wobble.value = withSequence(
      withTiming(-10, { duration: 60 }),
      withTiming(10, { duration: 70 }),
      withTiming(-7, { duration: 70 }),
      withTiming(6, { duration: 70 }),
      withTiming(0, { duration: 70 }),
    );
    pressScale.value = withSequence(
      withTiming(0.94, { duration: 80 }),
      withTiming(1, { duration: 120 }),
    );
  }, [pressScale, wobble, wobbleToken]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -progress.value * travelDistance },
      { translateX: wobble.value },
      { scale: pressScale.value },
    ],
  }));

  const gradientId = `bubble-fill-${id}`;
  const shineId = `bubble-shine-${id}`;
  const radius = size / 2;

  return (
    <Animated.View
      style={[
        styles.wrap,
        { bottom: -size, height: size, left, width: size },
        animatedStyle,
      ]}
    >
      <Pressable
        accessibilityLabel={`Bubble ${number}`}
        accessibilityRole="button"
        disabled={paused}
        onPress={(event) => {
          onPress(id, event.nativeEvent.pageX, event.nativeEvent.pageY);
        }}
        style={styles.pressable}
        testID={`bubble-${id}`}
      >
        <Svg height={size} width={size}>
          <Defs>
            <RadialGradient cx="34%" cy="30%" id={gradientId} r="72%">
              <Stop offset="0%" stopColor={palette.inner} stopOpacity="0.78" />
              <Stop offset="52%" stopColor={palette.mid} stopOpacity="0.7" />
              <Stop offset="100%" stopColor={palette.rim} stopOpacity="0.62" />
            </RadialGradient>
            <RadialGradient cx="32%" cy="26%" id={shineId} r="38%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle
            cx={radius}
            cy={radius}
            fill={`url(#${gradientId})`}
            r={radius - 2}
          />
          <Circle
            cx={radius}
            cy={radius}
            fill="none"
            opacity={0.9}
            r={radius - 3}
            stroke="#FFFFFF"
            strokeWidth={3}
          />
          <Circle
            cx={radius}
            cy={radius}
            fill="none"
            opacity={0.75}
            r={radius - 8}
            stroke={palette.glow}
            strokeWidth={5}
          />
          <Ellipse
            cx={radius * 0.68}
            cy={radius * 0.58}
            fill={`url(#${shineId})`}
            rx={radius * 0.34}
            ry={radius * 0.2}
          />
          <Ellipse
            cx={radius * 0.62}
            cy={radius * 0.5}
            fill="#FFFFFF"
            opacity={0.88}
            rx={radius * 0.18}
            ry={radius * 0.1}
          />
          <Circle
            cx={radius * 1.38}
            cy={radius * 1.32}
            fill="#FFFFFF"
            opacity={0.4}
            r={radius * 0.08}
          />
        </Svg>
        <View pointerEvents="none" style={styles.numberWrap}>
          <Text
            style={[
              styles.number,
              {
                fontSize: number >= 10 ? size * 0.38 : size * 0.46,
              },
            ]}
          >
            {number}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  number: {
    color: '#FFFFFF',
    fontWeight: '800',
    textShadowColor: 'rgba(40, 70, 110, 0.35)',
    textShadowOffset: { height: 2, width: 0 },
    textShadowRadius: 4,
  },
  numberWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressable: {
    height: '100%',
    width: '100%',
  },
  wrap: {
    position: 'absolute',
  },
});
