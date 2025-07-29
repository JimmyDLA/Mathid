import { useState, useEffect, useRef } from "react";
import { View, Text, Dimensions, StyleSheet } from "react-native";
import { SafeScreen } from '@/components/templates';
import { Bubble } from '@/components/organisms'

const { width } = Dimensions.get('window');
function generateID(length = 8) {
  return Math.random().toString(36).slice(2, length + 2);
}
export const MiniGame = ({}) => {
  /*
    mini game will only last 20 secs
    random target number 0 - 10
    random timer for target number 3 - 10 secs
    generate random bubble numbers, pop as many as you can
    things needed:
    1. natural upwards animation for floating bubbles
    2. add pop animation
    3. add speeds (slow, normal, fast)
    4. 
  */

  const [target, setTarget] = useState(Math.floor(Math.random() * 11));
  const [bubbles, setBubbles] = useState([]);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(5);
  const intervalSpawn = useRef<ReturnType<typeof setInterval> | null>(null);
  const intervalCountdown = useRef<ReturnType<typeof setInterval> | null >(null);
  const bubblesRef = useRef(bubbles);

  useEffect(() => {
    bubblesRef.current = bubbles;
    // debugger
  }, [bubbles]);

  const spawnBubble = () => {
    // if (bubblesRef.current.length > 10) {
    //   clearInterval(interval.current);
    //   return;
    // }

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
  };

  useEffect(() => {
    intervalSpawn.current = setInterval(spawnBubble, 1000);
    // intervalCountdown.current = setInterval(countdown, 1000);
    return () => {
      clearInterval(intervalSpawn.current);
      clearInterval(intervalCountdown.current);
    }
  }, []);

  const countdown = () => {
    // console.log('time - r1',time, time<0)
    if (time <= 0) {
      // console.log('time <= 0')

      clearInterval(intervalCountdown.current)
      return intervalCountdown.current = null
    }
    setTime(prev => prev - 1)
  }

  const handlePop = (bubbleId, bubbleNumber, isPopped = false) => {
    // console.log('Removing: ', {bubbleId, bubbleNumber})
    if (bubbleNumber === target && isPopped) {
      console.log({score})
      setScore((prev) => prev + 1);
    }
    setBubbles((prev) => prev.filter((bubble) => bubble.id !== bubbleId));
  };
  
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.targetText}>🎯 Target: {target}</Text>
        <Text style={styles.targetText}>Timer: {time}</Text>
        <Text style={styles.scoreText}>Score: {score}</Text>
      </View>

      {/* Render Bubbles */}
      {bubbles.map((bubble,idx) => (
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
  )
}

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
    zIndex: 1
  },
  targetText: {
    fontSize: 24,
    // color: 'white',
  },
  scoreText: {
    fontSize: 24,
    // color: 'white',
  },
});