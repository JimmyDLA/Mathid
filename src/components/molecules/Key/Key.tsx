import { Text, useWindowDimensions } from 'react-native';

import { colors } from '@/theme/color';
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
  const { height, width } = useWindowDimensions();
  const isTablet = width >= 768;
  const isCompact = !isTablet && height < 860;
  const size = isTablet ? 108 : isCompact ? 70 : 78;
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
        height: size,
        justifyContent: 'center',
        width: size,
      }}
      lipColor={lipColor}
      lipSize={tactileLip}
      onPress={() => onKeyPress(item)}
      style={{ borderRadius: 22 }}
      testID={`key-${item}`}
    >
      {isDelete ? (
        <BackspaceIcon
          color={colors.peachIcon}
          size={isTablet ? 36 : isCompact ? 26 : 30}
        />
      ) : isCheck ? (
        <CheckIcon
          color={colors.white}
          size={isTablet ? 38 : isCompact ? 28 : 32}
        />
      ) : (
        <Text
          style={[
            roundedText,
            {
              color: colors.keyText,
              fontSize: isTablet ? 40 : isCompact ? 28 : 32,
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
