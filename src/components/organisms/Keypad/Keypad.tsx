import { useWindowDimensions, View } from 'react-native';

import { Key } from '@/components/molecules';

type Props = {
  onKeyPress: (item: number | string) => void;
};

export const Keypad = ({ onKeyPress }: Props) => {
  const { height, width } = useWindowDimensions();
  const isTablet = width >= 768;
  const isCompact = !isTablet && height < 860;
  const keySize = isTablet ? 108 : isCompact ? 70 : 78;
  const gap = isTablet ? 22 : isCompact ? 12 : 14;

  return (
    <View
      style={{
        alignItems: 'center',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap,
        justifyContent: 'center',
        width: keySize * 3 + gap * 2,
      }}
    >
      <Key item={1} onKeyPress={onKeyPress} />
      <Key item={2} onKeyPress={onKeyPress} />
      <Key item={3} onKeyPress={onKeyPress} />
      <Key item={4} onKeyPress={onKeyPress} />
      <Key item={5} onKeyPress={onKeyPress} />
      <Key item={6} onKeyPress={onKeyPress} />
      <Key item={7} onKeyPress={onKeyPress} />
      <Key item={8} onKeyPress={onKeyPress} />
      <Key item={9} onKeyPress={onKeyPress} />
      <Key item={'del'} onKeyPress={onKeyPress} />
      <Key item={0} onKeyPress={onKeyPress} />
      <Key item={'check'} onKeyPress={onKeyPress} />
    </View>
  );
};
