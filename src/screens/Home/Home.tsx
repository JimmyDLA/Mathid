import type { RootScreenProps } from '@/navigation/types';
import type { OperatorMap } from '@/store/AppContext';

import { useEffect, useState } from 'react';
import { Button, Text, TouchableOpacity, View } from 'react-native';

import { Paths } from '@/navigation/paths';

import { AssetByVariant } from '@/components/atoms';
import { LevelButton, OperatorButton } from '@/components/organisms';
import { SafeScreen } from '@/components/templates';

import { useAppContext } from '@/store/AppContext';

type Operator = keyof OperatorMap;

export const Home = ({ navigation }: RootScreenProps<Paths.Home>) => {
  const [isReady, setIsReady] = useState(false);
  const [levelSelect, setLevelSelect] = useState('');
  const [operatorSelect, setOperatorSelect] = useState<OperatorMap>({
    add: false,
    sub: false,
    mul: false,
    div: false,
  });
  const { updateLevel, updateOperators } = useAppContext();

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
    updateLevel(levelSelect);
    updateOperators(operatorSelect);
    navigation.push(Paths.Problem);
  };

  const handleStartGame = () => {
    navigation.push(Paths.MiniGame);
  };
  return (
    <SafeScreen style={styles.homeCont}>
      <View>
        <Text style={styles.header}>Choose Level</Text>
        <View style={styles.levelCont}>
          <LevelButton
            handleClick={updateSelectedLevel}
            level={'veryEasy'}
            isSelected={levelSelect === 'veryEasy'}
          />
          <LevelButton
            handleClick={updateSelectedLevel}
            level={'easy'}
            isSelected={levelSelect === 'easy'}
          />
          <LevelButton
            handleClick={updateSelectedLevel}
            level={'medium'}
            isSelected={levelSelect === 'medium'}
          />
          <LevelButton
            handleClick={updateSelectedLevel}
            level={'hard'}
            isSelected={levelSelect === 'hard'}
          />
          <LevelButton
            handleClick={updateSelectedLevel}
            level={'veryHard'}
            isSelected={levelSelect === 'veryHard'}
          />
        </View>
        <Button title="Mini Game" onPress={handleStartGame} />
      </View>
      <View>
        <Text style={styles.header}>Choose Any Operator</Text>
        <View style={styles.operatorCont}>
          <OperatorButton
            handleClick={updateSelectedOperator}
            operator={'add'}
            isSelected={operatorSelect.add}
          />
          <OperatorButton
            handleClick={updateSelectedOperator}
            operator={'sub'}
            isSelected={operatorSelect.sub}
          />
          <OperatorButton
            handleClick={updateSelectedOperator}
            operator={'mul'}
            isSelected={operatorSelect.mul}
          />
          <OperatorButton
            handleClick={updateSelectedOperator}
            operator={'div'}
            isSelected={operatorSelect.div}
          />
        </View>
      </View>
      <View>
        <TouchableOpacity disabled={!isReady} onPress={handleStart}>
          <AssetByVariant
            path={isReady ? 'start-button' : 'start-button-off'}
            resizeMode={'contain'}
          />
        </TouchableOpacity>
      </View>
    </SafeScreen>
  );
};

const styles = {
  homeCont: {
    justifyContent: 'space-around' as const,
    alignItems: 'center' as const,
  },
  header: {
    fontSize: 30,
    textAlign: 'center' as const,
    paddingBottom: 30,
  },
  levelCont: {
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 70,
  },
  operatorCont: {
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 70,
  },
};
