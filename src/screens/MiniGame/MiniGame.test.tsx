import type { RootScreenProps } from '@/navigation/types';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Paths } from '@/navigation/paths';

import TestAppWrapper from '@/../__mocks__/TestAppWrapper';

import { MiniGame } from './MiniGame';

const navigation = {
  goBack: jest.fn(),
} as unknown as RootScreenProps<Paths.MiniGame>['navigation'];

const route = {
  key: 'miniGame',
  name: Paths.MiniGame,
} as RootScreenProps<Paths.MiniGame>['route'];

function renderMiniGame() {
  return render(
    <SafeAreaProvider>
      <MiniGame navigation={navigation} route={route} />
    </SafeAreaProvider>,
    { wrapper: TestAppWrapper },
  );
}

describe('MiniGame screen', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    navigation.goBack = jest.fn();
  });

  afterEach(() => {
    cleanup();
    jest.useRealTimers();
  });

  test('shows the start overlay and kid-friendly HUD cards', () => {
    renderMiniGame();

    expect(screen.getByTestId('overlay-start')).toBeTruthy();
    expect(screen.getByTestId('hud-target')).toBeTruthy();
    expect(screen.getByTestId('hud-timer')).toBeTruthy();
    expect(screen.getByTestId('hud-score')).toBeTruthy();
    expect(screen.getByText('TARGET')).toBeTruthy();
    expect(screen.getByText('TIMER')).toBeTruthy();
    expect(screen.getByText('SCORE')).toBeTruthy();
  });

  test('starts a round, pauses the timer, and resumes play', () => {
    renderMiniGame();

    fireEvent.press(screen.getByTestId('play-button'));
    expect(screen.queryByTestId('overlay-start')).toBeNull();
    expect(screen.getByText('30s')).toBeTruthy();

    fireEvent.press(screen.getByTestId('pause-button'));
    expect(screen.getByTestId('overlay-paused')).toBeTruthy();

    act(() => {
      jest.advanceTimersByTime(3000);
    });
    expect(screen.getByText('30s')).toBeTruthy();

    fireEvent.press(screen.getByTestId('resume-button'));
    expect(screen.queryByTestId('overlay-paused')).toBeNull();

    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(screen.getByText('28s')).toBeTruthy();
  });

  test('lets the player leave from the pause overlay', () => {
    renderMiniGame();

    fireEvent.press(screen.getByTestId('play-button'));
    fireEvent.press(screen.getByTestId('pause-button'));
    fireEvent.press(screen.getByTestId('exit-button'));

    expect(navigation.goBack).toHaveBeenCalled();
  });
});
