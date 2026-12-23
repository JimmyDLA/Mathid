import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

type Props = {
  color: string;
  label: string;
  onDone: () => void;
  x: number;
  y: number;
};

const DROPLETS = [
  { dx: -46, dy: -38, size: 12 },
  { dx: 42, dy: -44, size: 10 },
  { dx: -28, dy: 36, size: 9 },
  { dx: 36, dy: 30, size: 11 },
  { dx: 8, dy: -54, size: 8 },
  { dx: -52, dy: 8, size: 7 },
  { dx: 54, dy: -6, size: 8 },
];

export function PopBurst({ color, label, onDone, x, y }: Props) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(
      1,
      { duration: 720, easing: Easing.out(Easing.cubic) },
      (finished) => {
        if (finished) {
          runOnJS(onDone)();
        }
      },
    );
  }, [onDone, progress]);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [{ scale: 0.4 + progress.value * 1.5 }],
  }));

  const popupStyle = useAnimatedStyle(() => ({
    opacity: progress.value < 0.75 ? 1 : 1 - (progress.value - 0.75) / 0.25,
    transform: [
      { translateY: -18 - progress.value * 42 },
      { scale: 0.86 + progress.value * 0.2 },
    ],
  }));

  return (
    <View
      pointerEvents="none"
      style={[styles.wrap, { left: x - 70, top: y - 70 }]}
    >
      <Animated.View style={[styles.ring, ringStyle]} />
      {DROPLETS.map((droplet, index) => (
        <Droplet
          color={color}
          delay={index * 18}
          dx={droplet.dx}
          dy={droplet.dy}
          key={`${droplet.dx}-${droplet.dy}`}
          size={droplet.size}
        />
      ))}
      <Animated.View style={[styles.popup, popupStyle]}>
        <Text style={styles.popupText}>{label}</Text>
      </Animated.View>
    </View>
  );
}

function Droplet({
  color,
  delay,
  dx,
  dy,
  size,
}: {
  color: string;
  delay: number;
  dx: number;
  dy: number;
  size: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withTiming(1, { duration: 560, easing: Easing.out(Easing.quad) }),
    );
  }, [delay, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateX: dx * progress.value },
      { translateY: dy * progress.value },
      { scale: 1 - progress.value * 0.35 },
    ],
  }));

  return (
    <Animated.View style={[styles.droplet, style]}>
      <Svg height={size + 8} width={size + 8}>
        <Circle
          cx={(size + 8) / 2}
          cy={(size + 8) / 2}
          fill={color}
          r={size / 2}
        />
        <Path
          d={`M${size * 0.35} ${size * 0.2} Q ${size * 0.2} ${size * 0.45} ${size * 0.42} ${size * 0.55}`}
          fill="none"
          stroke="#FFFFFF"
          strokeLinecap="round"
          strokeWidth="1.6"
        />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  droplet: {
    left: 62,
    position: 'absolute',
    top: 62,
  },
  popup: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderColor: 'rgba(255,255,255,0.95)',
    borderRadius: 22,
    borderWidth: 2,
    left: 38,
    minWidth: 64,
    paddingHorizontal: 12,
    paddingVertical: 6,
    position: 'absolute',
    top: 8,
  },
  popupText: {
    color: '#3AA0E8',
    fontSize: 22,
    fontWeight: '800',
  },
  ring: {
    borderColor: 'rgba(255,255,255,0.85)',
    borderRadius: 70,
    borderWidth: 4,
    height: 140,
    width: 140,
  },
  wrap: {
    height: 140,
    position: 'absolute',
    width: 140,
    zIndex: 20,
  },
});
