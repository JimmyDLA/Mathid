import { useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';

import { Bubble } from '@/components/organisms';

const { width } = Dimensions.get('window');

type BubbleItem = {
  id: string;
  left: number;
  number: number;
  speed: number;
};

function generateID(length = 8) {
  return Math.random()
    .toString(36)
    .slice(2, length + 2);
}

export const MiniGame = () => {
  const [target] = useState(Math.floor(Math.random() * 11));
  const [bubbles, setBubbles] = useState<BubbleItem[]>([]);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(5);
  const intervalSpawn = useRef<ReturnType<typeof setInterval> | null>(null);
  const intervalCountdown = useRef<ReturnType<typeof setInterval> | null>(null);
  const bubblesRef = useRef(bubbles);

  useEffect(() => {
    bubblesRef.current = bubbles;
  }, [bubbles]);

  const spawnBubble = useCallback(() => {
    const newBubble = {
      id: generateID(5),
      number: Math.floor(Math.random() * 11),
      speed: Math.random() * 3000 + 7000,
      left: Math.random() * (width - 60),
    };

    const targetBubble = {
      id: generateID(5),
      number: target,
      speed: Math.random() * 3000 + 7000,
      left: Math.random() * (width - 60),
    };

    setBubbles((prev) => [...prev, newBubble, targetBubble]);
  }, [target]);

  const countdown = useCallback(() => {
    setTime((prev) => {
      if (prev <= 0) {
        if (intervalCountdown.current) {
          clearInterval(intervalCountdown.current);
          intervalCountdown.current = null;
        }
        return prev;
      }
      return prev - 1;
    });
  }, []);

  useEffect(() => {
    intervalSpawn.current = setInterval(spawnBubble, 1000);
    intervalCountdown.current = setInterval(countdown, 1000);
    return () => {
      if (intervalSpawn.current) {
        clearInterval(intervalSpawn.current);
      }
      if (intervalCountdown.current) {
        clearInterval(intervalCountdown.current);
      }
    };
  }, [countdown, spawnBubble]);

  const handlePop = (
    bubbleId: string,
    bubbleNumber: number,
    isPopped = false,
  ) => {
    if (bubbleNumber === target && isPopped) {
      setScore((prev) => prev + 1);
    }
    setBubbles((prev) => prev.filter((bubble) => bubble.id !== bubbleId));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.targetText}>🎯 Target: {target}</Text>
        <Text style={styles.targetText}>Timer: {time}</Text>
        <Text style={styles.scoreText}>Score: {score}</Text>
      </View>

      {bubbles.map((bubble) => (
        <Bubble
          key={bubble.id}
          id={bubble.id}
          number={bubble.number}
          speed={bubble.speed}
          onPop={handlePop}
          left={bubble.left}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(253, 121, 255, 1)',
  },
  header: {
    padding: 20,
    paddingTop: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    zIndex: 1,
  },
  targetText: {
    fontSize: 24,
  },
  scoreText: {
    fontSize: 24,
  },
});
