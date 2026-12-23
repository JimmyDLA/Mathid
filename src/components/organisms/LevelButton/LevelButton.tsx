import { TouchableOpacity } from 'react-native';

import { AssetByVariant } from '@/components/atoms';

type Props = {
  handleClick: (level: string) => void;
  isSelected: boolean;
  level: string;
};

export const LevelButton = ({ isSelected, level, handleClick }: Props) => {
  return (
    <TouchableOpacity onPress={() => handleClick(level)}>
      {isSelected ? (
        <AssetByVariant path={`${level}-on`} resizeMode={'contain'} />
      ) : (
        <AssetByVariant path={`${level}-off`} resizeMode={'contain'} />
      )}
    </TouchableOpacity>
  );
};
