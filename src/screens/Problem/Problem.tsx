import type { MathOperator } from '@/helper';
import type { RootScreenProps } from '@/navigation/types';
import type { OperatorMap } from '@/store/AppContext';

import LottieView from 'lottie-react-native';
import { useEffect, useRef, useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';

import { colors } from '@/theme/color';
import { roundedText } from '@/theme/playful';
import { Paths } from '@/navigation/paths';

import { ChevronLeftIcon, StarIcon, TrophyIcon } from '@/components/atoms';
import { TactilePressable } from '@/components/molecules';
import { Keypad } from '@/components/organisms';
import { SafeScreen } from '@/components/templates';

import { generateMathProblem } from '@/helper';
import { useAppContext } from '@/store/AppContext';

import lottieCorrect from '../../../assets/lottie/lottie-correct.json';
import lottieStar from '../../../assets/lottie/lottie-star.json';
import lottieTrophy from '../../../assets/lottie/lottie-trophy.json';
import lottieWrong from '../../../assets/lottie/lottie-wrong.json';

const displayOperator = (sign: string) => {
  if (sign === 'x') {
    return '×';
  }
  if (sign === '-') {
    return '−';
  }
  return sign;
};

export const Problem = ({ navigation }: RootScreenProps<Paths.Problem>) => {
  const { height, width } = useWindowDimensions();
  const isTablet = width >= 768;
  const isCompact = !isTablet && height < 860;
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
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | undefined>();
  const [showStarBurst, setShowStarBurst] = useState(false);
  const [showTrophyBurst, setShowTrophyBurst] = useState(false);
  const modalGifRef = useRef<LottieView>(null);
  const starRef = useRef<LottieView>(null);
  const trophyRef = useRef<LottieView>(null);
  const cardWidth = Math.min(
    width - (isTablet ? 120 : 40),
    isTablet ? 520 : 360,
  );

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
      setFeedback(undefined);
    }, 1700);
  };

  const handleCheck = () => {
    if (Number(answer) === math.answer) {
      setCorrect(true);
      setFeedback('correct');
      setShowModal(true);
      setAnswer('');
      clearModal();
      handleNewMathProblem();
      setTimeout(() => {
        modalGifRef.current?.play();
      }, 1);
      setTimeout(() => {
        setShowStarBurst(true);
        starRef.current?.play();
        setTimeout(() => {
          const totalStars = stars + 1;
          setStars(totalStars);
          setShowStarBurst(false);
          if (totalStars % 10 === 0) {
            const totalTrophies = totalStars / 10;
            setTrophies(totalTrophies);
            setShowTrophyBurst(true);
            trophyRef.current?.play();
            setTimeout(() => {
              setShowTrophyBurst(false);
            }, 1200);
          }
        }, 800);
      }, 1800);
    } else {
      setCorrect(false);
      setFeedback('wrong');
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

  const answerBorder =
    feedback === 'correct'
      ? colors.easy
      : feedback === 'wrong'
        ? colors.veryHard
        : colors.cardBorder;

  return (
    <SafeScreen style={{ backgroundColor: colors.canvas }}>
      <View
        style={{
          alignItems: 'center',
          flex: 1,
          paddingBottom: isTablet ? 28 : 10,
          paddingHorizontal: isTablet ? 32 : 16,
          paddingTop: isTablet ? 12 : 4,
        }}
      >
        <View
          style={{
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: isTablet ? 24 : 12,
            width: '100%',
          }}
        >
          <TactilePressable
            accessibilityLabel="Back"
            faceStyle={{
              alignItems: 'center',
              backgroundColor: colors.white,
              borderColor: colors.cardBorder,
              borderRadius: 26,
              borderWidth: 2,
              height: isTablet ? 56 : 48,
              justifyContent: 'center',
              width: isTablet ? 56 : 48,
            }}
            lipColor={colors.backLip}
            onPress={() => navigation.goBack()}
            style={{ borderRadius: 26 }}
            testID="back-button"
          >
            <ChevronLeftIcon color={colors.ink} size={isTablet ? 26 : 22} />
          </TactilePressable>

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View
              style={{
                backgroundColor: colors.trophyLip,
                borderRadius: 22,
                paddingBottom: 4,
              }}
            >
              <View
                style={{
                  alignItems: 'center',
                  backgroundColor: colors.trophyFace,
                  borderRadius: 22,
                  flexDirection: 'row',
                  gap: 6,
                  minWidth: isTablet ? 92 : 78,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                }}
              >
                <TrophyIcon
                  color={colors.trophyText}
                  size={isTablet ? 24 : 20}
                />
                <Text
                  style={[
                    roundedText,
                    {
                      color: colors.trophyText,
                      fontSize: isTablet ? 24 : 20,
                      fontWeight: '800',
                    },
                  ]}
                  testID="trophy-count"
                >
                  {trophies}
                </Text>
                <LottieView
                  autoPlay={false}
                  loop={false}
                  ref={trophyRef}
                  source={lottieTrophy}
                  style={{
                    height: 42,
                    opacity: showTrophyBurst ? 1 : 0,
                    position: 'absolute',
                    right: 18,
                    top: -8,
                    width: 42,
                  }}
                />
              </View>
            </View>

            <View
              style={{
                backgroundColor: colors.starLip,
                borderRadius: 22,
                paddingBottom: 4,
              }}
            >
              <View
                style={{
                  alignItems: 'center',
                  backgroundColor: colors.starFace,
                  borderRadius: 22,
                  flexDirection: 'row',
                  gap: 6,
                  minWidth: isTablet ? 92 : 78,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                }}
              >
                <StarIcon
                  color={colors.starText}
                  filled
                  size={isTablet ? 24 : 20}
                />
                <Text
                  style={[
                    roundedText,
                    {
                      color: colors.starText,
                      fontSize: isTablet ? 24 : 20,
                      fontWeight: '800',
                    },
                  ]}
                  testID="star-count"
                >
                  {stars}
                </Text>
                <LottieView
                  autoPlay={false}
                  loop={false}
                  ref={starRef}
                  source={lottieStar}
                  style={{
                    height: 42,
                    opacity: showStarBurst ? 1 : 0,
                    position: 'absolute',
                    right: 18,
                    top: -8,
                    width: 42,
                  }}
                />
              </View>
            </View>
          </View>
        </View>

        <View
          style={{
            backgroundColor: colors.cardLip,
            borderRadius: 32,
            marginBottom: isTablet ? 28 : 14,
            paddingBottom: 6,
            width: cardWidth,
          }}
        >
          <View
            style={{
              backgroundColor: colors.white,
              borderColor:
                feedback === 'correct'
                  ? colors.easy
                  : feedback === 'wrong'
                    ? colors.veryHard
                    : colors.cardBorder,
              borderRadius: 32,
              borderWidth: 2,
              paddingBottom: isTablet ? 24 : isCompact ? 14 : 18,
              paddingHorizontal: isTablet ? 28 : 22,
              paddingTop: isTablet ? 22 : isCompact ? 12 : 16,
            }}
          >
            <Text
              style={[
                roundedText,
                {
                  color: colors.easy,
                  fontSize: isTablet ? 108 : isCompact ? 68 : 80,
                  fontWeight: '800',
                  textAlign: 'center',
                },
              ]}
              testID="problem-num1"
            >
              {math.num1}
            </Text>
            <Text
              style={[
                roundedText,
                {
                  color: colors.hard,
                  fontSize: isTablet ? 72 : isCompact ? 44 : 52,
                  fontWeight: '800',
                  marginTop: isTablet ? -8 : -6,
                  paddingLeft: isTablet ? 28 : 18,
                },
              ]}
              testID="problem-operator"
            >
              {displayOperator(math.operatorSign)}
            </Text>
            <Text
              style={[
                roundedText,
                {
                  color: colors.medium,
                  fontSize: isTablet ? 108 : isCompact ? 68 : 80,
                  fontWeight: '800',
                  marginTop: isTablet ? -12 : -10,
                  textAlign: 'center',
                },
              ]}
              testID="problem-num2"
            >
              {math.num2}
            </Text>
            <View
              style={{
                alignSelf: 'center',
                backgroundColor: colors.yellow,
                borderRadius: 8,
                height: isTablet ? 12 : 10,
                marginBottom: isTablet ? 18 : 14,
                marginTop: isTablet ? 8 : 4,
                width: '86%',
              }}
            />
            <View
              style={{
                alignItems: 'center',
                backgroundColor: colors.answerBg,
                borderColor: answerBorder,
                borderRadius: 18,
                borderStyle: 'dashed',
                borderWidth: 2,
                justifyContent: 'center',
                minHeight: isTablet ? 72 : 58,
                paddingHorizontal: 12,
              }}
            >
              <Text
                style={[
                  roundedText,
                  {
                    color: colors.keyText,
                    fontSize: isTablet ? 40 : 32,
                    fontWeight: '800',
                    minHeight: isTablet ? 48 : 38,
                  },
                ]}
                testID="answer-text"
              >
                {answer}
              </Text>
            </View>
          </View>
        </View>

        <View style={{ flex: 1 }} />
        <Keypad onKeyPress={handleKeyPress} />
      </View>

      {showModal && (
        <View
          pointerEvents="none"
          style={{
            alignItems: 'center',
            backgroundColor: 'rgba(243,246,251,0.72)',
            bottom: 0,
            justifyContent: 'center',
            left: 0,
            position: 'absolute',
            right: 0,
            top: 0,
            zIndex: 2,
          }}
        >
          <LottieView
            autoPlay
            loop={false}
            ref={modalGifRef}
            source={correct ? lottieCorrect : lottieWrong}
            style={{ height: '55%', width: '100%' }}
          />
        </View>
      )}
    </SafeScreen>
  );
};
