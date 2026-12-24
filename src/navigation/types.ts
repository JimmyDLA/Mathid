import type { StackScreenProps } from '@react-navigation/stack';
import type { Paths } from '@/navigation/paths';

export type MiniGameSource = 'home' | 'practice';
export type MessengerRole = 'dad' | 'daughter';

export type RootStackParamList = {
  [Paths.Example]: undefined;
  [Paths.Startup]: undefined;
  [Paths.Home]: undefined;
  [Paths.Problem]:
    | {
        earnedStars?: number;
        payoutNonce?: number;
      }
    | undefined;
  [Paths.MiniGame]:
    | {
        source?: MiniGameSource;
      }
    | undefined;
  [Paths.Messenger]: {
    pin: string;
    role: MessengerRole;
  };
};

export type RootScreenProps<
  S extends keyof RootStackParamList = keyof RootStackParamList,
> = StackScreenProps<RootStackParamList, S>;
