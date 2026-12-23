import { Text, useWindowDimensions } from 'react-native';

import { colors } from '@/theme/color';
import { roundedText, tactileLip, tactileLipSelected } from '@/theme/playful';

import { TactilePressable } from '@/components/molecules/TactilePressable/TactilePressable';

type Operator = 'add' | 'sub' | 'mul' | 'div';

const OPERATORS = {
  add: {
    color: colors.veryEasy,
    label: 'Add',
    lip: colors.veryEasyLip,
    symbol: '+',
  },
  div: {
    color: colors.hard,
    label: 'Divide',
    lip: colors.hardLip,
    symbol: '÷',
  },
  mul: {
    color: colors.medium,
    label: 'Multiply',
    lip: colors.mediumLip,
    symbol: '×',
  },
  sub: {
    color: colors.easy,
    label: 'Subtract',
    lip: colors.easyLip,
    symbol: '−',
  },
} as const;

type Props = {
  handleClick: (operator: Operator) => void;
  isSelected: boolean;
  operator: Operator;
};

export const OperatorButton = ({
  isSelected,
  operator,
  handleClick,
}: Props) => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const size = isTablet ? 92 : 74;
  const config = OPERATORS[operator];
  const faceColor = isSelected ? config.color : colors.white;
  const symbolColor = isSelected ? colors.white : config.color;
  const lipColor = isSelected ? config.lip : colors.whiteLip;

  return (
    <TactilePressable
      accessibilityLabel={config.label}
      accessibilityState={{ selected: isSelected }}
      faceStyle={{
        alignItems: 'center',
        backgroundColor: faceColor,
        borderColor: isSelected ? config.lip : colors.cardBorder,
        borderRadius: size / 2,
        borderWidth: 2,
        height: size,
        justifyContent: 'center',
        width: size,
      }}
      lipColor={lipColor}
      lipSize={isSelected ? tactileLipSelected : tactileLip}
      onPress={() => handleClick(operator)}
      style={{ borderRadius: size / 2 }}
      testID={`operator-${operator}`}
    >
      <Text
        style={[
          roundedText,
          {
            color: symbolColor,
            fontSize: isTablet ? 42 : 34,
            fontWeight: '800',
            lineHeight: isTablet ? 46 : 38,
          },
        ]}
      >
        {config.symbol}
      </Text>
    </TactilePressable>
  );
};
