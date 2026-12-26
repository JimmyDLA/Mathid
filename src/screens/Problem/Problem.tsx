import type { ComponentRef } from 'react';
import type { MathOperator } from '@/helper';
import type { RootScreenProps } from '@/navigation/types';
import type { OperatorMap } from '@/store/AppContext';

import LottieView from 'lottie-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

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
import { roleForSecretPin } from '../Messenger/secretPins';
import { StarRewardCelebration } from './StarRewardCelebration';
import {
  applyBonusStars,
  MINI_GAME_LAUNCH_DELAY_MS,
  shouldLaunchMiniGame,
  STAR_REWARD_START_DELAY_MS,
  trophiesForStars,
} from './starRewards';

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
    clearMiniGameReward,
    state: { level, operators, practice },
    updatePracticeSession,
  } = useAppContext();
  const operatorArr = (Object.keys(operators) as MathOperator[]).filter(
    (key) => operators[key as keyof OperatorMap],
  );
  const [math, setMath] = useState(
    () => practice.math ?? generateMathProblem(level, operatorArr),
  );
  const [stars, setStars] = useState(practice.stars);
  const [mathStars, setMathStars] = useState(practice.mathStars);
  const [trophies, setTrophies] = useState(practice.trophies);
  const [answer, setAnswer] = useState(practice.answer);
  const [displayedStars, setDisplayedStars] = useState(practice.stars);
  const [showModal, setShowModal] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | undefined>();
  const [showStarBurst, setShowStarBurst] = useState(false);
  const [showTrophyBurst, setShowTrophyBurst] = useState(false);
  const [rewardStars, setRewardStars] = useState(0);
  const [rewardFromTotal, setRewardFromTotal] = useState(0);
  const [badgeTarget, setBadgeTarget] = useState({ x: width - 48, y: 56 });
  const [screenReady, setScreenReady] = useState(false);
  const modalGifRef = useRef<LottieView>(null);
  const starRef = useRef<LottieView>(null);
  const trophyRef = useRef<LottieView>(null);
  const starBadgeRef = useRef<ComponentRef<typeof View>>(null);
  const starsRef = useRef(practice.stars);
  const lastMiniGameMathStars = useRef(practice.lastMiniGameMathStars);
  const launchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const rewardStartTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const badgePulse = useSharedValue(1);
  const cardWidth = Math.min(
    width - (isTablet ? 120 : 40),
    isTablet ? 520 : 360,
  );

  const persistSession = useCallback(
    (next: {
      answer?: string;
      lastMiniGameMathStars?: number;
      math?: typeof math;
      mathStars?: number;
      stars?: number;
      trophies?: number;
    }) => {
      updatePracticeSession(next);
    },
    [updatePracticeSession],
  );

  const pulseStarBadge = useCallback(() => {
    badgePulse.value = withSequence(
      withTiming(1.18, { duration: 120 }),
      withTiming(1, { duration: 160 }),
    );
  }, [badgePulse]);

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgePulse.value }],
  }));

  useEffect(() => {
    starsRef.current = stars;
  }, [stars]);

  useEffect(() => {
    persistSession({
      answer,
      lastMiniGameMathStars: lastMiniGameMathStars.current,
      math,
      mathStars,
      stars,
      trophies,
    });
  }, [answer, math, mathStars, persistSession, stars, trophies]);

  useEffect(() => {
    let focusFallback: ReturnType<typeof setTimeout> | undefined;
    const unsubscribeBlur = navigation.addListener('blur', () => {
      if (focusFallback) {
        clearTimeout(focusFallback);
      }
      setScreenReady(false);
    });
    const unsubscribeFocus = navigation.addListener('focus', () => {
      focusFallback = setTimeout(() => {
        setScreenReady(true);
      }, 420);
    });
    const unsubscribeTransition = navigation.addListener(
      'transitionEnd',
      (event) => {
        if (!event.data.closing) {
          if (focusFallback) {
            clearTimeout(focusFallback);
          }
          setScreenReady(true);
        }
      },
    );

    return () => {
      if (focusFallback) {
        clearTimeout(focusFallback);
      }
      unsubscribeBlur();
      unsubscribeFocus();
      unsubscribeTransition();
    };
  }, [navigation]);

  useEffect(() => {
    const earnedStars = practice.pendingMiniGameStars;
    if (!screenReady || earnedStars === undefined) {
      return;
    }

    if (rewardStartTimer.current) {
      clearTimeout(rewardStartTimer.current);
    }

    rewardStartTimer.current = setTimeout(() => {
      clearMiniGameReward();

      if (earnedStars <= 0) {
        return;
      }

      const previousTotal = starsRef.current;
      const nextStars = applyBonusStars(previousTotal, earnedStars);
      const nextTrophies = trophiesForStars(nextStars);
      setDisplayedStars(previousTotal);
      setRewardFromTotal(previousTotal);
      setRewardStars(earnedStars);
      setStars(nextStars);
      setTrophies(nextTrophies);
      persistSession({ stars: nextStars, trophies: nextTrophies });
      pulseStarBadge();
    }, STAR_REWARD_START_DELAY_MS);

    return () => {
      if (rewardStartTimer.current) {
        clearTimeout(rewardStartTimer.current);
      }
    };
  }, [
    clearMiniGameReward,
    persistSession,
    practice.pendingMiniGameStars,
    pulseStarBadge,
    screenReady,
  ]);

  useEffect(() => {
    return () => {
      if (launchTimer.current) {
        clearTimeout(launchTimer.current);
      }
      if (rewardStartTimer.current) {
        clearTimeout(rewardStartTimer.current);
      }
    };
  }, []);

  const handleNewMathProblem = () =>
    setMath(generateMathProblem(level, operatorArr));

  const clearModal = () => {
    setTimeout(() => {
      setShowModal(false);
      setFeedback(undefined);
    }, 1700);
  };

  const openMessengerIfSecret = (value: string) => {
    const role = roleForSecretPin(value);
    if (!role) {
      return false;
    }

    setAnswer('');
    persistSession({ answer: '' });
    navigation.push(Paths.Messenger, { pin: value, role });
    return true;
  };

  const handleCheck = () => {
    if (openMessengerIfSecret(answer)) {
      return;
    }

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
          const nextMathStars = mathStars + 1;
          const totalTrophies = trophiesForStars(totalStars);
          setStars(totalStars);
          setDisplayedStars(totalStars);
          setMathStars(nextMathStars);
          setShowStarBurst(false);
          if (totalTrophies > trophies) {
            setTrophies(totalTrophies);
            setShowTrophyBurst(true);
            trophyRef.current?.play();
            setTimeout(() => {
              setShowTrophyBurst(false);
            }, 1200);
          }
          if (
            shouldLaunchMiniGame({
              lastLaunchedMathStars: lastMiniGameMathStars.current,
              mathStars: nextMathStars,
            })
          ) {
            lastMiniGameMathStars.current = nextMathStars;
            persistSession({ lastMiniGameMathStars: nextMathStars });
            launchTimer.current = setTimeout(() => {
              navigation.push(Paths.MiniGame, { source: 'practice' });
            }, MINI_GAME_LAUNCH_DELAY_MS);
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
      const nextAnswer = `${answer}${key}`;
      if (openMessengerIfSecret(nextAnswer)) {
        return;
      }
      setAnswer(nextAnswer);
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
              onLayout={() => {
                starBadgeRef.current?.measureInWindow(
                  (x, y, badgeWidth, badgeHeight) => {
                    setBadgeTarget({
                      x: x + badgeWidth / 2,
                      y: y + badgeHeight / 2,
                    });
                  },
                );
              }}
              ref={starBadgeRef}
            >
              <Animated.View
                style={[
                  {
                    backgroundColor: colors.starLip,
                    borderRadius: 22,
                    paddingBottom: 4,
                  },
                  badgeStyle,
                ]}
                testID="star-badge"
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
                    {displayedStars}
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
              </Animated.View>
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

      {rewardStars > 0 ? (
        <StarRewardCelebration
          earnedStars={rewardStars}
          fromTotal={rewardFromTotal}
          onCount={(value) => {
            setDisplayedStars(value);
          }}
          onDone={() => {
            setDisplayedStars(stars);
            setRewardStars(0);
          }}
          targetX={badgeTarget.x}
          targetY={badgeTarget.y}
        />
      ) : null}
    </SafeScreen>
  );
};
