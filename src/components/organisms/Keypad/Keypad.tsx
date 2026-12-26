import { View } from 'react-native';

import { usePracticeLayout } from '@/theme/hooks/usePracticeLayout';

import { Key } from '@/components/molecules';

type Props = {
  onKeyPress: (item: number | string) => void;
};

export const Keypad = ({ onKeyPress }: Props) => {
  const { keyGap, keySize } = usePracticeLayout();

  return (
    <View
      style={{
        alignItems: 'center',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: keyGap,
        justifyContent: 'center',
        width: keySize * 3 + keyGap * 2,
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
