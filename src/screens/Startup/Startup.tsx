import type { RootScreenProps } from '@/navigation/types';

import LottieView from 'lottie-react-native';
import { useEffect } from 'react';
import { View } from 'react-native';

import { useTheme } from '@/theme';
import { Paths } from '@/navigation/paths';

import { AssetByVariant } from '@/components/atoms';
import { SafeScreen } from '@/components/templates';

import lottieLogo from '../../../assets/lottie/lottie-logo.json';
import { colors } from '../../theme/color';

function Startup({ navigation }: RootScreenProps<Paths.Startup>) {
  const { layout } = useTheme();

  useEffect(() => {
    setTimeout(() => {
      navigation.reset({
        index: 0,
        routes: [{ name: Paths.Home }],
      });
    }, 2000);
  });

  return (
    <SafeScreen>
      <View
        style={[
          layout.flex_1,
          layout.col,
          layout.itemsCenter,
          layout.justifyCenter,
          styles,
        ]}
      >
        <AssetByVariant path={'Mathid'} resizeMode={'contain'} />
        <LottieView
          source={lottieLogo}
          style={{ width: '100%', height: '60%' }}
          autoPlay
          loop
        />
      </View>
    </SafeScreen>
  );
}

const styles = {
  backgroundColor: colors.aliceBlue,
};

export default Startup;
