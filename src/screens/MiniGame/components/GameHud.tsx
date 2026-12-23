import type { TimerTone } from '../constants';
import type { GameMetrics } from '../gameLogic';

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getTimerBarColor } from '../gameLogic';
import {
  PauseIcon,
  PlayIcon,
  SparkleIcon,
  StarIcon,
  StopwatchIcon,
  TargetIcon,
} from './HudIcons';

type Props = {
  metrics: GameMetrics;
  onPausePress: () => void;
  paused: boolean;
  remainingSeconds: number;
  score: number;
  streak: number;
  target: number;
  timerTone: TimerTone;
  totalSeconds: number;
};

export function GameHud({
  metrics,
  onPausePress,
  paused,
  remainingSeconds,
  score,
  streak,
  target,
  timerTone,
  totalSeconds,
}: Props) {
  const progress = Math.max(0, Math.min(1, remainingSeconds / totalSeconds));
  const iconSize = metrics.isPad ? 54 : 40;
  const numberSize = metrics.isPad ? 42 : 30;
  const labelSize = metrics.isPad ? 13 : 11;

  return (
    <View style={[styles.row, { gap: metrics.cardGap }]}>
      <Pressable
        accessibilityLabel={paused ? 'Resume game' : 'Pause game'}
        accessibilityRole="button"
        onPress={onPausePress}
        style={[
          styles.pauseButton,
          {
            borderRadius: metrics.pauseSize / 2,
            height: metrics.pauseSize,
            width: metrics.pauseSize,
          },
        ]}
        testID="pause-button"
      >
        {paused ? (
          <PlayIcon size={metrics.isPad ? 24 : 20} />
        ) : (
          <PauseIcon size={metrics.isPad ? 24 : 20} />
        )}
      </Pressable>

      <View
        style={[styles.card, { height: metrics.hudCardHeight }]}
        testID="hud-target"
      >
        <Text style={[styles.label, { fontSize: labelSize }]}>TARGET</Text>
        <View style={styles.cardBody}>
          <TargetIcon size={iconSize} />
          <View
            style={[
              styles.targetBadge,
              {
                borderRadius: metrics.isPad ? 28 : 22,
                height: metrics.isPad ? 56 : 44,
                width: metrics.isPad ? 56 : 44,
              },
            ]}
          >
            <Text style={[styles.targetNumber, { fontSize: numberSize }]}>
              {target}
            </Text>
          </View>
        </View>
      </View>

      <View
        style={[styles.card, { height: metrics.hudCardHeight }]}
        testID="hud-timer"
      >
        <Text style={[styles.label, { fontSize: labelSize }]}>TIMER</Text>
        <View style={styles.cardBody}>
          <StopwatchIcon size={iconSize} />
          <View style={styles.timerBlock}>
            <Text style={[styles.timerValue, { fontSize: numberSize }]}>
              {remainingSeconds}s
            </Text>
            <View style={styles.timerTrack}>
              <View
                style={[
                  styles.timerFill,
                  {
                    backgroundColor: getTimerBarColor(timerTone),
                    width: `${Math.round(progress * 100)}%`,
                  },
                ]}
              />
            </View>
          </View>
        </View>
      </View>

      <View
        style={[styles.card, { height: metrics.hudCardHeight }]}
        testID="hud-score"
      >
        <Text style={[styles.label, { fontSize: labelSize }]}>SCORE</Text>
        <View style={styles.cardBody}>
          <View>
            <StarIcon size={iconSize} />
            <View style={styles.starSparkle}>
              <SparkleIcon size={metrics.isPad ? 14 : 11} />
            </View>
          </View>
          <View>
            <Text style={[styles.scoreValue, { fontSize: numberSize }]}>
              {score}
            </Text>
            {streak >= 2 ? (
              <View style={styles.streakBadge} testID="streak-badge">
                <Text style={styles.streakText}>x{streak}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderColor: 'rgba(255,255,255,0.95)',
    borderRadius: 28,
    borderWidth: 1,
    elevation: 6,
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: '#6AA7C9',
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
  },
  cardBody: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  label: {
    color: '#7B879C',
    fontWeight: '800',
    letterSpacing: 1.1,
    marginBottom: 2,
    textAlign: 'center',
  },
  pauseButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    elevation: 5,
    justifyContent: 'center',
    shadowColor: '#6AA7C9',
    shadowOffset: { height: 6, width: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  scoreValue: {
    color: '#243044',
    fontWeight: '800',
    textAlign: 'center',
  },
  starSparkle: {
    position: 'absolute',
    right: -4,
    top: -2,
  },
  streakBadge: {
    alignSelf: 'center',
    backgroundColor: '#F5B942',
    borderRadius: 10,
    marginTop: 2,
    paddingHorizontal: 8,
    paddingVertical: 1,
  },
  streakText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  targetBadge: {
    alignItems: 'center',
    backgroundColor: '#FFD84A',
    justifyContent: 'center',
    shadowColor: '#E0B020',
    shadowOffset: { height: 3, width: 0 },
    shadowOpacity: 0.28,
    shadowRadius: 4,
  },
  targetNumber: {
    color: '#FFFFFF',
    fontWeight: '800',
    textShadowColor: 'rgba(180, 120, 0, 0.25)',
    textShadowOffset: { height: 1, width: 0 },
    textShadowRadius: 2,
  },
  timerBlock: {
    flexShrink: 1,
    minWidth: 72,
  },
  timerFill: {
    borderRadius: 8,
    height: '100%',
  },
  timerTrack: {
    backgroundColor: '#E6EEF5',
    borderRadius: 8,
    height: 10,
    marginTop: 4,
    overflow: 'hidden',
    width: '100%',
  },
  timerValue: {
    color: '#243044',
    fontWeight: '800',
  },
});
