import type { TextStyle } from 'react-native';

import { Platform } from 'react-native';

export const roundedFontFamily = Platform.select({
  android: 'sans-serif-medium',
  ios: 'SF Pro Rounded',
  default: undefined,
});

export const roundedText: TextStyle = {
  fontFamily: roundedFontFamily,
};

export const tactileLip = 5;
export const tactileLipSelected = 6;
