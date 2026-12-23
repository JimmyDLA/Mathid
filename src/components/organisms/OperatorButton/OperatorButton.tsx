import { TouchableOpacity } from 'react-native';

import { AssetByVariant } from '@/components/atoms';

type Operator = 'add' | 'sub' | 'mul' | 'div';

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
  return (
    <TouchableOpacity onPress={() => handleClick(operator)}>
      {isSelected ? (
        <AssetByVariant path={`${operator}-on`} resizeMode={'contain'} />
      ) : (
        <AssetByVariant path={`${operator}-off`} resizeMode={'contain'} />
      )}
    </TouchableOpacity>
  );
};
