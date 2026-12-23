import type { PropsWithChildren } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { Pressable, View } from 'react-native';

import { tactileLip } from '@/theme/playful';

type Props = PropsWithChildren<{
  accessibilityLabel?: string;
  accessibilityState?: {
    disabled?: boolean;
    selected?: boolean;
  };
  disabled?: boolean;
  faceStyle?: StyleProp<ViewStyle>;
  lipColor: string;
  lipSize?: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}>;

export function TactilePressable({
  accessibilityLabel = undefined,
  accessibilityState = undefined,
  children = undefined,
  disabled = false,
  faceStyle = undefined,
  lipColor,
  lipSize = tactileLip,
  onPress = undefined,
  style = undefined,
  testID = undefined,
}: Props) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled, ...accessibilityState }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
    >
      {({ pressed }) => {
        const isDown = pressed && !disabled;

        return (
          <View
            style={[
              {
                backgroundColor: lipColor,
                opacity: disabled ? 0.45 : 1,
                paddingBottom: isDown ? 0 : lipSize,
                transform: [{ translateY: isDown ? lipSize : 0 }],
              },
              style,
            ]}
          >
            <View style={faceStyle}>{children}</View>
          </View>
        );
      }}
    </Pressable>
  );
}
