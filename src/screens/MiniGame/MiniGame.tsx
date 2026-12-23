import type { BubbleItem, GamePhase, PopBurstItem } from './types';
import type { RootScreenProps } from '@/navigation/types';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  Vibration,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Paths } from '@/navigation/paths';

import { Bubble } from '@/components/organisms';

import { useAppContext } from '@/store/AppContext';

import { GameBackground } from './components/GameBackground';
import { GameHud } from './components/GameHud';
import { GameOverlay } from './components/GameOverlay';
import { PopBurst } from './components/PopBurst';
import {
  INITIAL_BUBBLE_COUNT,
  MAX_ACTIVE_BUBBLES,
  ROUND_SECONDS,
  SPAWN_INTERVAL_MS,
} from './constants';
import {
  createTarget,
  generateId,
  getGameMetrics,
  getTimerTone,
  nextStreak,
  pickBubbleNumber,
  pickPalette,
  pickSpawnLeft,
  scorePopupLabel,
} from './gameLogic';

export const MiniGame = ({
  navigation,
  route,
}: RootScreenProps<Paths.MiniGame>) => {
  const { height, width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const metrics = useMemo(() => getGameMetrics(width, height), [height, width]);
  const fromPractice = route.params?.source === 'practice';
  const { queueMiniGameReward } = useAppContext();

  const [phase, setPhase] = useState<GamePhase>('start');
  const [target, setTarget] = useState(() => createTarget());
  const [bubbles, setBubbles] = useState<BubbleItem[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [bursts, setBursts] = useState<PopBurstItem[]>([]);
  const [wobbleTokens, setWobbleTokens] = useState<Record<string, number>>({});
  const [playfieldHeight, setPlayfieldHeight] = useState(height);

  const recentNumbers = useRef<number[]>([]);
  const recentLefts = useRef<number[]>([]);
  const bubblesRef = useRef(bubbles);
  const phaseRef = useRef(phase);
  const streakRef = useRef(streak);
  const targetRef = useRef(target);

  bubblesRef.current = bubbles;
  phaseRef.current = phase;
  streakRef.current = streak;
  targetRef.current = target;

  const travelDistance = playfieldHeight + metrics.bubbleSize + 24;
  const playing = phase === 'playing';

  const beginRound = useCallback((nextTarget: number) => {
    recentNumbers.current = [];
    recentLefts.current = [];
    streakRef.current = 0;
    targetRef.current = nextTarget;
    setTarget(nextTarget);
    bubblesRef.current = [];
    setBubbles([]);
    setScore(0);
    setStreak(0);
    setTimeLeft(ROUND_SECONDS);
    setBursts([]);
    setWobbleTokens({});
    setPhase('playing');
  }, []);

  const handlePlay = useCallback(() => {
    if (phaseRef.current === 'start') {
      beginRound(targetRef.current);
      return;
    }

    beginRound(createTarget());
  }, [beginRound]);

  const spawnBubble = useCallback(() => {
    if (bubblesRef.current.length >= MAX_ACTIVE_BUBBLES) {
      return;
    }

    const number = pickBubbleNumber({
      recentNumbers: recentNumbers.current,
      target: targetRef.current,
    });
    const left = pickSpawnLeft({
      bubbleSize: metrics.bubbleSize,
      occupiedLefts: recentLefts.current,
      width,
    });
    const nextBubble = {
      id: generateId(6),
      left,
      number,
      palette: pickPalette(),
      speed: 8000 + Math.random() * 3500,
    };

    recentNumbers.current = [...recentNumbers.current, number].slice(-6);
    recentLefts.current = [...recentLefts.current, left].slice(-5);
    bubblesRef.current = [...bubblesRef.current, nextBubble];
    setBubbles(bubblesRef.current);
  }, [metrics.bubbleSize, width]);

  useEffect(() => {
    if (!playing) {
      return;
    }

    for (let index = 0; index < INITIAL_BUBBLE_COUNT; index += 1) {
      spawnBubble();
    }
    const spawnTimer = setInterval(spawnBubble, SPAWN_INTERVAL_MS);
    const countdownTimer = setInterval(() => {
      setTimeLeft((current) => (current <= 1 ? 0 : current - 1));
    }, 1000);

    return () => {
      clearInterval(spawnTimer);
      clearInterval(countdownTimer);
    };
  }, [playing, spawnBubble]);

  useEffect(() => {
    if (playing && timeLeft === 0) {
      setPhase('gameOver');
      bubblesRef.current = [];
      setBubbles([]);
    }
  }, [playing, timeLeft]);

  const handleFloatAway = useCallback((id: string) => {
    bubblesRef.current = bubblesRef.current.filter(
      (bubble) => bubble.id !== id,
    );
    setBubbles(bubblesRef.current);
  }, []);

  const handleBubblePress = useCallback(
    (id: string, pageX: number, pageY: number) => {
      if (phaseRef.current !== 'playing') {
        return;
      }

      const bubble = bubblesRef.current.find((item) => item.id === id);
      if (!bubble) {
        return;
      }

      if (bubble.number !== targetRef.current) {
        Vibration.vibrate(18);
        const resetStreak = nextStreak(streakRef.current, false);
        streakRef.current = resetStreak;
        setStreak(resetStreak);
        setWobbleTokens((current) => ({
          ...current,
          [id]: (current[id] ?? 0) + 1,
        }));
        return;
      }

      Vibration.vibrate(12);
      const updatedStreak = nextStreak(streakRef.current, true);
      streakRef.current = updatedStreak;
      bubblesRef.current = bubblesRef.current.filter((item) => item.id !== id);
      setBubbles(bubblesRef.current);
      setScore((current) => current + 1);
      setStreak(updatedStreak);
      setBursts((existing) => [
        ...existing,
        {
          color: bubble.palette.mid,
          id: `${id}-burst`,
          label: scorePopupLabel(updatedStreak),
          x: pageX,
          y: pageY,
        },
      ]);
    },
    [],
  );

  const handlePausePress = () => {
    if (phase === 'playing') {
      setPhase('paused');
      return;
    }
    if (phase === 'paused') {
      setPhase('playing');
    }
  };

  const returnToPractice = (earnedStars: number) => {
    queueMiniGameReward(earnedStars);
    navigation.goBack();
  };

  const handleExit = () => {
    if (fromPractice) {
      returnToPractice(0);
      return;
    }

    navigation.goBack();
  };

  const handleCollectStars = () => {
    returnToPractice(score);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <GameBackground />

      <View
        style={[
          styles.hudWrap,
          {
            paddingHorizontal: metrics.hudPadding,
            paddingTop: insets.top + (metrics.isPad ? 16 : 8),
          },
        ]}
      >
        <GameHud
          metrics={metrics}
          onPausePress={handlePausePress}
          paused={phase === 'paused'}
          remainingSeconds={timeLeft}
          score={score}
          streak={streak}
          target={target}
          timerTone={getTimerTone(timeLeft, ROUND_SECONDS)}
          totalSeconds={ROUND_SECONDS}
        />
      </View>

      <View
        collapsable={false}
        onLayout={(event) => {
          setPlayfieldHeight(event.nativeEvent.layout.height);
        }}
        style={styles.playfield}
      >
        {bubbles.map((bubble) => (
          <Bubble
            id={bubble.id}
            key={bubble.id}
            left={bubble.left}
            number={bubble.number}
            onFloatAway={handleFloatAway}
            onPress={handleBubblePress}
            palette={bubble.palette}
            paused={phase !== 'playing'}
            size={metrics.bubbleSize}
            speed={bubble.speed}
            travelDistance={travelDistance}
            wobbleToken={wobbleTokens[bubble.id] ?? 0}
          />
        ))}
      </View>

      {bursts.map((burst) => (
        <PopBurst
          color={burst.color}
          key={burst.id}
          label={burst.label}
          onDone={() => {
            setBursts((current) =>
              current.filter((item) => item.id !== burst.id),
            );
          }}
          x={burst.x}
          y={burst.y}
        />
      ))}

      <GameOverlay
        fromPractice={fromPractice}
        isPad={metrics.isPad}
        onCollect={handleCollectStars}
        onExit={handleExit}
        onPlay={handlePlay}
        onResume={() => {
          setPhase('playing');
        }}
        phase={phase}
        score={score}
        target={target}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  hudWrap: {
    zIndex: 20,
  },
  playfield: {
    flex: 1,
    overflow: 'hidden',
    zIndex: 1,
  },
});
