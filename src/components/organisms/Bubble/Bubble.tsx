import LottieView from 'lottie-react-native';
import React, { FC, useEffect, useRef, useState } from 'react';
import { Pressable, Text } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import lottiePop from '../../../../assets/lottie/lottie-pop.json';

interface BubbleProps {
  key: string;
  number: number;
  id: string;
  onPop: (id: string, num: number, isPopped?: boolean) => void;
  speed: number;
  left: number;
}
export const Bubble: FC<BubbleProps> = ({ id, number, onPop, speed, left }) => {
  const [isPopped, setIsPopped] = useState(false);
  const lottieRef = useRef<LottieView>(null);
  const translateY = useSharedValue(100);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    left,
  }));

  useEffect(() => {
    if (isPopped && lottieRef.current) {
      lottieRef.current.play();
      // Call onPop after animation completes (you can adjust this duration)
      setTimeout(() => onPop(id, number, true), 750);
    }
  }, [id, isPopped, number, onPop]);

  useEffect(() => {
    translateY.value = withTiming(
      -1200,
      { duration: speed, easing: Easing.linear },
      (finished) => {
        if (finished) {
          runOnJS(onPop)(id, number); // safely call JS from worklet
        }
      },
    );
  }, [id, number, onPop, speed, translateY]);

  const handleOnPop = () => {
    setIsPopped(true);
  };

  return (
    <Animated.View
      style={[animatedStyle, { position: 'absolute', bottom: -100 }]}
    >
      {/* Bubble View */}
      <Pressable
        onPress={handleOnPop}
        disabled={isPopped}
        style={{
          position: 'absolute',
          width: 120,
          height: 120,
          borderRadius: 60,
          backgroundColor: 'rgba(86, 227, 237, 0.4)',
          justifyContent: 'center',
          alignItems: 'center',
          opacity: isPopped ? 0 : 1,
        }}
      >
        <Text style={{ fontSize: 40, color: 'white' }}>{number}</Text>
      </Pressable>

      {/* Lottie Animation */}
      <LottieView
        ref={lottieRef}
        source={lottiePop}
        loop={false}
        autoPlay={false}
        style={{
          width: 400,
          height: 200,
          marginLeft: -150,
          opacity: isPopped ? 1 : 0,
        }}
      />
    </Animated.View>
  );
};
