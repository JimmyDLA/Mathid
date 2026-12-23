import type { GamePhase } from '../types';

import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  fromPractice?: boolean;
  isPad: boolean;
  onCollect?: () => void;
  onExit: () => void;
  onPlay: () => void;
  onResume: () => void;
  phase: GamePhase;
  score: number;
  target: number;
};

export function GameOverlay({
  fromPractice = false,
  isPad,
  onCollect = undefined,
  onExit,
  onPlay,
  onResume,
  phase,
  score,
  target,
}: Props) {
  if (phase === 'playing') {
    return null;
  }

  const title =
    phase === 'start'
      ? 'Bubble Pop'
      : phase === 'paused'
        ? 'Paused'
        : 'Round Complete!';
  const starLabel = score === 1 ? 'star' : 'stars';
  const subtitle =
    phase === 'start'
      ? `Pop every bubble that matches ${target}.`
      : phase === 'paused'
        ? 'The bubbles and timer are waiting for you.'
        : fromPractice
          ? `You earned ${score} ${starLabel} by popping the target ${target}.`
          : `You scored ${score} by popping the target ${target}.`;
  const collectStars = fromPractice && phase === 'gameOver';
  const exitLabel = fromPractice ? 'Back to Math' : 'Back to Menu';

  return (
    <View style={styles.backdrop} testID={`overlay-${phase}`}>
      <View
        style={[
          styles.card,
          { padding: isPad ? 36 : 24, width: isPad ? 460 : 320 },
        ]}
      >
        <Text style={[styles.title, { fontSize: isPad ? 40 : 30 }]}>
          {title}
        </Text>
        <Text style={[styles.subtitle, { fontSize: isPad ? 20 : 16 }]}>
          {subtitle}
        </Text>
        {phase === 'gameOver' ? (
          <Text
            style={[styles.score, { fontSize: isPad ? 56 : 42 }]}
            testID="earned-stars"
          >
            {fromPractice ? `${score} ★` : score}
          </Text>
        ) : null}

        {phase === 'paused' ? (
          <Pressable
            onPress={onResume}
            style={styles.primaryButton}
            testID="resume-button"
          >
            <Text style={styles.primaryLabel}>Keep Playing</Text>
          </Pressable>
        ) : collectStars ? (
          <Pressable
            onPress={onCollect}
            style={styles.primaryButton}
            testID="collect-stars-button"
          >
            <Text style={styles.primaryLabel}>Collect Stars</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={onPlay}
            style={styles.primaryButton}
            testID="play-button"
          >
            <Text style={styles.primaryLabel}>
              {phase === 'start' ? 'Play' : 'Play Again'}
            </Text>
          </Pressable>
        )}

        {collectStars ? (
          <Pressable
            onPress={onPlay}
            style={styles.secondaryButton}
            testID="play-button"
          >
            <Text style={styles.secondaryLabel}>Play Again</Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={onExit}
          style={styles.secondaryButton}
          testID="exit-button"
        >
          <Text style={styles.secondaryLabel}>{exitLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    backgroundColor: 'rgba(92, 168, 196, 0.28)',
    justifyContent: 'center',
    paddingHorizontal: 24,
    zIndex: 30,
  },
  card: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 36,
    shadowColor: '#4E8EAE',
    shadowOffset: { height: 12, width: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
  },
  primaryButton: {
    backgroundColor: '#3DDC97',
    borderRadius: 24,
    marginTop: 22,
    minWidth: 200,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  primaryLabel: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  score: {
    color: '#243044',
    fontWeight: '800',
    marginTop: 8,
  },
  secondaryButton: {
    marginTop: 14,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  secondaryLabel: {
    color: '#5B6B86',
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    color: '#5B6B86',
    fontWeight: '600',
    marginTop: 10,
    textAlign: 'center',
  },
  title: {
    color: '#243044',
    fontWeight: '800',
    textAlign: 'center',
  },
});
