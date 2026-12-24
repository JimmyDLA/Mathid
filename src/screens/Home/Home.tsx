import type { RootScreenProps } from '@/navigation/types';
import type { OperatorMap } from '@/store/AppContext';

import { useEffect, useState } from 'react';
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';

import { colors } from '@/theme/color';
import { roundedText } from '@/theme/playful';
import { Paths } from '@/navigation/paths';

import { GamepadIcon, PlayIcon } from '@/components/atoms';
import { TactilePressable } from '@/components/molecules';
import { LevelButton, OperatorButton } from '@/components/organisms';
import { SafeScreen } from '@/components/templates';

import { useAppContext } from '@/store/AppContext';

type Operator = keyof OperatorMap;

const LEVEL_ROWS_TABLET = [
  ['veryEasy', 'easy', 'medium'],
  ['hard', 'veryHard'],
] as const;

const LEVEL_ROWS_PHONE = [
  ['veryEasy', 'easy'],
  ['medium', 'hard'],
  ['veryHard'],
] as const;

export const Home = ({ navigation }: RootScreenProps<Paths.Home>) => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const [isReady, setIsReady] = useState(false);
  const [levelSelect, setLevelSelect] = useState('');
  const [operatorSelect, setOperatorSelect] = useState<OperatorMap>({
    add: false,
    sub: false,
    mul: false,
    div: false,
  });
  const { resetPracticeSession, updateLevel, updateOperators } =
    useAppContext();
  const levelRows = isTablet ? LEVEL_ROWS_TABLET : LEVEL_ROWS_PHONE;
  const contentWidth = Math.min(
    width - (isTablet ? 80 : 32),
    isTablet ? 720 : 420,
  );

  useEffect(() => {
    if (levelSelect) {
      for (const key of Object.keys(operatorSelect) as Operator[]) {
        if (operatorSelect[key]) {
          return setIsReady(true);
        }
      }
    }
    return setIsReady(false);
  }, [levelSelect, operatorSelect]);

  const updateSelectedLevel = (level: string) => {
    setLevelSelect(level);
  };

  const updateSelectedOperator = (operator: Operator) => {
    setOperatorSelect({
      ...operatorSelect,
      [operator]: !operatorSelect[operator],
    });
  };

  const handleStart = () => {
    resetPracticeSession();
    updateLevel(levelSelect);
    updateOperators(operatorSelect);
    navigation.push(Paths.Problem);
  };

  const handleStartGame = () => {
    navigation.push(Paths.MiniGame);
  };

  return (
    <SafeScreen style={{ backgroundColor: colors.canvas }}>
      <ScrollView
        contentContainerStyle={{
          alignItems: 'center',
          flexGrow: 1,
          paddingBottom: isTablet ? 36 : 20,
          paddingHorizontal: isTablet ? 40 : 16,
          paddingTop: isTablet ? 28 : 12,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'space-between',
            maxWidth: contentWidth,
            width: '100%',
          }}
        >
          <View>
            <Text
              style={[
                roundedText,
                {
                  color: colors.ink,
                  fontSize: isTablet ? 40 : 32,
                  fontWeight: '800',
                  marginBottom: isTablet ? 28 : 20,
                  textAlign: 'center',
                },
              ]}
            >
              Choose Level
            </Text>
            <View style={{ gap: isTablet ? 18 : 14 }}>
              {levelRows.map((row) => (
                <View
                  key={row.join('-')}
                  style={{
                    flexDirection: 'row',
                    gap: isTablet ? 18 : 12,
                    justifyContent: 'center',
                  }}
                >
                  {row.map((level) => (
                    <View
                      key={level}
                      style={{
                        flex: row.length === 1 ? 0 : 1,
                        maxWidth:
                          row.length === 1 ? (isTablet ? 220 : 168) : undefined,
                        width: row.length === 1 ? '48%' : undefined,
                      }}
                    >
                      <LevelButton
                        handleClick={updateSelectedLevel}
                        isSelected={levelSelect === level}
                        level={level}
                      />
                    </View>
                  ))}
                </View>
              ))}
            </View>
            <View
              style={{ alignItems: 'center', marginTop: isTablet ? 28 : 22 }}
            >
              <TactilePressable
                accessibilityLabel="Mini Game"
                faceStyle={{
                  alignItems: 'center',
                  backgroundColor: colors.miniFace,
                  borderColor: colors.miniLip,
                  borderRadius: 28,
                  borderWidth: 2,
                  flexDirection: 'row',
                  gap: 12,
                  justifyContent: 'center',
                  minWidth: isTablet ? 280 : 230,
                  paddingHorizontal: 28,
                  paddingVertical: isTablet ? 16 : 13,
                }}
                lipColor={colors.miniLip}
                onPress={handleStartGame}
                style={{ borderRadius: 28 }}
                testID="mini-game-button"
              >
                <GamepadIcon
                  color={colors.miniText}
                  size={isTablet ? 40 : 34}
                />
                <Text
                  style={[
                    roundedText,
                    {
                      color: colors.miniText,
                      fontSize: isTablet ? 26 : 22,
                      fontWeight: '800',
                    },
                  ]}
                >
                  Mini Game
                </Text>
              </TactilePressable>
            </View>
          </View>

          <View style={{ marginTop: isTablet ? 36 : 28 }}>
            <Text
              style={[
                roundedText,
                {
                  color: colors.ink,
                  fontSize: isTablet ? 36 : 28,
                  fontWeight: '800',
                  marginBottom: isTablet ? 24 : 18,
                  textAlign: 'center',
                },
              ]}
            >
              Choose Any Operator
            </Text>
            <View
              style={{
                flexDirection: 'row',
                gap: isTablet ? 28 : 16,
                justifyContent: 'center',
              }}
            >
              <OperatorButton
                handleClick={updateSelectedOperator}
                isSelected={operatorSelect.add}
                operator={'add'}
              />
              <OperatorButton
                handleClick={updateSelectedOperator}
                isSelected={operatorSelect.sub}
                operator={'sub'}
              />
              <OperatorButton
                handleClick={updateSelectedOperator}
                isSelected={operatorSelect.mul}
                operator={'mul'}
              />
              <OperatorButton
                handleClick={updateSelectedOperator}
                isSelected={operatorSelect.div}
                operator={'div'}
              />
            </View>
          </View>

          <View
            style={{
              alignItems: 'center',
              marginTop: isTablet ? 36 : 28,
            }}
          >
            <TactilePressable
              accessibilityLabel="Start"
              disabled={!isReady}
              faceStyle={{
                alignItems: 'center',
                backgroundColor: colors.startFace,
                borderColor: colors.startLip,
                borderRadius: 32,
                borderWidth: 2,
                flexDirection: 'row',
                gap: 12,
                justifyContent: 'center',
                minWidth: isTablet ? 280 : 230,
                paddingHorizontal: 36,
                paddingVertical: isTablet ? 18 : 15,
              }}
              lipColor={colors.startLip}
              onPress={handleStart}
              style={{ borderRadius: 32 }}
              testID="start-button"
            >
              <PlayIcon color={colors.white} size={isTablet ? 26 : 22} />
              <Text
                style={[
                  roundedText,
                  {
                    color: colors.white,
                    fontSize: isTablet ? 28 : 24,
                    fontWeight: '800',
                    letterSpacing: 1,
                  },
                ]}
              >
                START
              </Text>
            </TactilePressable>
          </View>
        </View>
      </ScrollView>
    </SafeScreen>
  );
};
