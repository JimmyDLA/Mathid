import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getPracticeLayout } from '@/theme/practiceLayout';

export function usePracticeLayout() {
  const { height, width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  return getPracticeLayout(width, height, insets);
}
