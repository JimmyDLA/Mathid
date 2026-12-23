import type { MathOperator } from '@/helper';
import type { RootScreenProps } from '@/navigation/types';
import type { OperatorMap } from '@/store/AppContext';

import LottieView from 'lottie-react-native';
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { colors } from '@/theme/color';
import { Paths } from '@/navigation/paths';

import { Keypad } from '@/components/organisms';
import { SafeScreen } from '@/components/templates';

import { generateMathProblem } from '@/helper';
import { useAppContext } from '@/store/AppContext';

import lottieCorrect from '../../../assets/lottie/lottie-correct.json';
import lottieStar from '../../../assets/lottie/lottie-star.json';
import lottieTrophy from '../../../assets/lottie/lottie-trophy.json';
import lottieWrong from '../../../assets/lottie/lottie-wrong.json';

export const Problem = ({ navigation }: RootScreenProps<Paths.Problem>) => {
  const {
    state: { level, operators },
  } = useAppContext();
  const operatorArr = (Object.keys(operators) as MathOperator[]).filter(
    (key) => operators[key as keyof OperatorMap],
  );
  const [math, setMath] = useState(generateMathProblem(level, operatorArr));
  const [stars, setStars] = useState(0);
  const [trophies, setTrophies] = useState(0);
  const [answer, setAnswer] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [correct, setCorrect] = useState(false);
  const modalGifRef = useRef<LottieView>(null);
  const starRef = useRef<LottieView>(null);
  const trophyRef = useRef<LottieView>(null);

  useEffect(() => {
    if (trophies > 0 && trophies % 10 === 0) {
      navigation.push(Paths.MiniGame);
    }
  }, [navigation, trophies]);

  const handleNewMathProblem = () =>
    setMath(generateMathProblem(level, operatorArr));

  const clearModal = () => {
    setTimeout(() => {
      setShowModal(false);
    }, 1700);
  };

  const handleCheck = () => {
    if (Number(answer) === math.answer) {
      setCorrect(true);
      setShowModal(true);
      setAnswer('');
      clearModal();
      handleNewMathProblem();
      setTimeout(() => {
        modalGifRef.current?.play();
      }, 1);
      setTimeout(() => {
        starRef.current?.play();
        setTimeout(() => {
          const totalStars = stars + 1;
          setStars(totalStars);
          if (totalStars % 10 === 0) {
            const totalTrophies = totalStars / 10;
            setTrophies(totalTrophies);
            trophyRef.current?.play();
          }
        }, 800);
      }, 1800);
    } else {
      setCorrect(false);
      setShowModal(true);
      setAnswer('');
      clearModal();
    }
  };

  const handleKeyPress = (key: number | string) => {
    if (key === 'check') {
      handleCheck();
    } else if (key === 'del') {
      setAnswer(answer.slice(0, -1));
    } else if (answer.length < 8) {
      setAnswer(answer + key);
    }
  };

  return (
    <SafeScreen>
      <LottieView
        source={lottieTrophy}
        style={{
          position: 'absolute',
          width: 100,
          height: 100,
          right: 150,
          top: 15,
        }}
        loop={false}
        autoPlay
        ref={trophyRef}
      />
      <Text style={{ position: 'absolute', right: 140, top: 35, fontSize: 50 }}>
        {trophies}
      </Text>
      <LottieView
        source={lottieStar}
        style={{
          position: 'absolute',
          width: 100,
          height: 100,
          right: 45,
          top: 20,
        }}
        loop={false}
        autoPlay
        ref={starRef}
      />
      <Text style={{ position: 'absolute', right: 20, top: 35, fontSize: 50 }}>
        {stars}
      </Text>

      <View style={styles.container}>
        <Text style={styles.num1}>{math.num1}</Text>
        <Text style={styles.operator}>{math.operatorSign}</Text>
        <Text style={styles.num2}>{math.num2}</Text>
        <Text style={styles.line}>{'______'}</Text>
        <Text style={styles.answer}>{answer}</Text>
        <Keypad onKeyPress={handleKeyPress} />
      </View>
      {showModal && (
        <View style={styles.lottieCont}>
          <LottieView
            source={correct ? lottieCorrect : lottieWrong}
            style={{ position: 'absolute', width: '100%', height: '60%' }}
            ref={modalGifRef}
            autoPlay
            loop={false}
          />
        </View>
      )}
    </SafeScreen>
  );
};

const styles = {
  container: {
    paddingTop: 100,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  num1: {
    fontSize: 120,
    color: colors.turq,
  },
  num2: {
    marginTop: -40,
    fontSize: 120,
    color: colors.blueYm,
  },
  button: {
    backgroundColor: 'pink',
    width: 300,
    height: 100,
  },
  lottieCont: {
    zIndex: 1,
    position: 'absolute' as const,
    width: '100%' as const,
    height: '130%' as const,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  operator: {
    marginTop: -40,
    alignSelf: 'flex-start' as const,
    paddingLeft: 200,
    fontSize: 120,
    color: colors.atomicTan,
  },
  line: {
    marginTop: -80,
    fontSize: 120,
    color: colors.yellow,
  },
  answer: {
    fontSize: 120,
    color: colors.lightPurp,
  },
};
