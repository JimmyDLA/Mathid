import { Text, useWindowDimensions, View } from 'react-native';

import { colors } from '@/theme/color';
import { roundedText, tactileLip, tactileLipSelected } from '@/theme/playful';

import { StarIcon } from '@/components/atoms/PlayfulIcon/PlayfulIcon';
import { TactilePressable } from '@/components/molecules/TactilePressable/TactilePressable';

const LEVELS = {
  easy: {
    color: colors.easy,
    filledStars: 2,
    label: 'Easy',
    lip: colors.easyLip,
  },
  hard: {
    color: colors.hard,
    filledStars: 4,
    label: 'Hard',
    lip: colors.hardLip,
  },
  medium: {
    color: colors.medium,
    filledStars: 3,
    label: 'Medium',
    lip: colors.mediumLip,
  },
  veryEasy: {
    color: colors.veryEasy,
    filledStars: 1,
    label: 'Very Easy',
    lip: colors.veryEasyLip,
  },
  veryHard: {
    color: colors.veryHard,
    filledStars: 5,
    label: 'Very Hard',
    lip: colors.veryHardLip,
  },
} as const;

type Level = keyof typeof LEVELS;

type Props = {
  handleClick: (level: string) => void;
  isSelected: boolean;
  level: string;
};

export const LevelButton = ({ isSelected, level, handleClick }: Props) => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const config = LEVELS[level as Level] ?? LEVELS.veryEasy;
  const starSize = isTablet ? 26 : width < 380 ? 16 : 18;
  const faceColor = isSelected ? config.color : colors.white;
  const contentColor = isSelected ? colors.white : config.color;
  const lipColor = isSelected ? config.lip : config.color;

  return (
    <TactilePressable
      accessibilityLabel={config.label}
      accessibilityState={{ selected: isSelected }}
      faceStyle={{
        alignItems: 'center',
        backgroundColor: faceColor,
        borderColor: isSelected ? config.lip : colors.cardBorder,
        borderRadius: 22,
        borderWidth: 2,
        justifyContent: 'center',
        minHeight: isTablet ? 132 : 108,
        paddingHorizontal: isTablet ? 16 : 8,
        paddingVertical: isTablet ? 18 : 12,
      }}
      lipColor={lipColor}
      lipSize={isSelected ? tactileLipSelected : tactileLip}
      onPress={() => handleClick(level)}
      style={{ borderRadius: 22, width: '100%' }}
      testID={`level-${level}`}
    >
      <View
        style={{
          flexDirection: 'row',
          gap: isTablet ? 4 : 2,
          marginBottom: isTablet ? 10 : 8,
        }}
      >
        {Array.from({ length: 5 }, (_, index) => (
          <StarIcon
            color={contentColor}
            filled={index < config.filledStars}
            key={`${level}-star-${index}`}
            size={starSize}
          />
        ))}
      </View>
      <Text
        style={[
          roundedText,
          {
            color: contentColor,
            fontSize: isTablet ? 24 : 16,
            fontWeight: '800',
            textAlign: 'center',
          },
        ]}
      >
        {config.label}
      </Text>
    </TactilePressable>
  );
};
