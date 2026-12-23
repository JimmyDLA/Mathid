import { TouchableOpacity } from 'react-native';

import { AssetByVariant } from '@/components/atoms';

type Props = {
  item: number | string;
  onKeyPress: (item: number | string) => void;
};

export const Key = ({ item, onKeyPress }: Props) => {
  return (
    <TouchableOpacity onPress={() => onKeyPress(item)}>
      <AssetByVariant path={`${item}-key`} resizeMode={'contain'} />
    </TouchableOpacity>
  );
};
