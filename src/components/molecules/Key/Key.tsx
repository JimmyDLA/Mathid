import { Text } from 'react-native';

import { colors } from '@/theme/color';
import { usePracticeLayout } from '@/theme/hooks/usePracticeLayout';
import { roundedText, tactileLip } from '@/theme/playful';

import {
  BackspaceIcon,
  CheckIcon,
} from '@/components/atoms/PlayfulIcon/PlayfulIcon';
import { TactilePressable } from '@/components/molecules/TactilePressable/TactilePressable';

type Props = {
  item: number | string;
  onKeyPress: (item: number | string) => void;
};

export const Key = ({ item, onKeyPress }: Props) => {
  const { keyCheckIconSize, keyDeleteIconSize, keyFontSize, keySize } =
    usePracticeLayout();
  const isDelete = item === 'del';
  const isCheck = item === 'check';
  const faceColor = isDelete
    ? colors.peach
    : isCheck
      ? colors.startFace
      : colors.white;
  const lipColor = isDelete
    ? colors.peachLip
    : isCheck
      ? colors.startLip
      : colors.whiteLip;
  const label = isDelete ? 'Delete' : isCheck ? 'Submit' : String(item);

  return (
    <TactilePressable
      accessibilityLabel={label}
      faceStyle={{
        alignItems: 'center',
        backgroundColor: faceColor,
        borderColor: isCheck
          ? colors.startLip
          : isDelete
            ? colors.peachLip
            : colors.cardBorder,
        borderRadius: 22,
        borderWidth: 2,
        height: keySize,
        justifyContent: 'center',
        width: keySize,
      }}
      lipColor={lipColor}
      lipSize={tactileLip}
      onPress={() => onKeyPress(item)}
      style={{ borderRadius: 22 }}
      testID={`key-${item}`}
    >
      {isDelete ? (
        <BackspaceIcon color={colors.peachIcon} size={keyDeleteIconSize} />
      ) : isCheck ? (
        <CheckIcon color={colors.white} size={keyCheckIconSize} />
      ) : (
        <Text
          style={[
            roundedText,
            {
              color: colors.keyText,
              fontSize: keyFontSize,
              fontWeight: '800',
            },
          ]}
        >
          {item}
        </Text>
      )}
    </TactilePressable>
  );
};
