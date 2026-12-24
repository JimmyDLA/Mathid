import type { RootScreenProps } from '@/navigation/types';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Paths } from '@/navigation/paths';

import TestAppWrapper from '@/../__mocks__/TestAppWrapper';
import { AppProvider } from '@/store/AppContext';

import { MiniGame } from './MiniGame';

const navigation = {
  goBack: jest.fn(),
  navigate: jest.fn(),
} as unknown as RootScreenProps<Paths.MiniGame>['navigation'];

const route = {
  key: 'miniGame',
  name: Paths.MiniGame,
} as RootScreenProps<Paths.MiniGame>['route'];

function renderMiniGame(
  params?: RootScreenProps<Paths.MiniGame>['route']['params'],
) {
  return render(
    <SafeAreaProvider>
      <AppProvider>
        <MiniGame
          navigation={navigation}
          route={
            { ...route, params } as RootScreenProps<Paths.MiniGame>['route']
          }
        />
      </AppProvider>
    </SafeAreaProvider>,
    { wrapper: TestAppWrapper },
  );
}

describe('MiniGame screen', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    navigation.goBack = jest.fn();
    navigation.navigate = jest.fn();
  });

  afterEach(() => {
    cleanup();
    jest.restoreAllMocks();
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

  test('keeps the start-screen target when Play is pressed', () => {
    const randomSpy = jest.spyOn(Math, 'random').mockReturnValueOnce(0.85);
    renderMiniGame();

    expect(screen.getByText('Pop every bubble that matches 9.')).toBeTruthy();
    expect(
      within(screen.getByTestId('hud-target')).getByText('9'),
    ).toBeTruthy();

    fireEvent.press(screen.getByTestId('play-button'));

    expect(screen.queryByTestId('overlay-start')).toBeNull();
    expect(
      within(screen.getByTestId('hud-target')).getByText('9'),
    ).toBeTruthy();

    randomSpy.mockRestore();
  });

  test('picks a fresh target when Play Again starts a new round', () => {
    const randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0.85);
    renderMiniGame();

    fireEvent.press(screen.getByTestId('play-button'));
    act(() => {
      jest.advanceTimersByTime(30_000);
    });

    expect(screen.getByTestId('overlay-gameOver')).toBeTruthy();
    expect(
      screen.getByText('You scored 0 by popping the target 9.'),
    ).toBeTruthy();

    randomSpy.mockReturnValue(0.05);
    fireEvent.press(screen.getByTestId('play-button'));

    expect(screen.queryByTestId('overlay-gameOver')).toBeNull();
    expect(
      within(screen.getByTestId('hud-target')).getByText('0'),
    ).toBeTruthy();

    randomSpy.mockRestore();
  });

  test('returns home from a standalone Mini Game round', () => {
    renderMiniGame();

    fireEvent.press(screen.getByTestId('play-button'));
    act(() => {
      jest.advanceTimersByTime(30_000);
    });

    expect(screen.getByText('Back to Menu')).toBeTruthy();
    fireEvent.press(screen.getByTestId('exit-button'));
    expect(navigation.goBack).toHaveBeenCalled();
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  test('returns to Math Practice with earned stars after a reward round', () => {
    const randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0.85);
    renderMiniGame({ source: 'practice' });

    fireEvent.press(screen.getByTestId('play-button'));
    act(() => {
      jest.advanceTimersByTime(30_000);
    });

    expect(screen.getByTestId('overlay-gameOver')).toBeTruthy();
    expect(
      screen.getByText('You earned 0 stars by popping the target 9.'),
    ).toBeTruthy();
    expect(screen.getByTestId('earned-stars').props.children).toBe('0 ★');
    expect(screen.getByText('Collect Stars')).toBeTruthy();
    expect(screen.getByText('Back to Math')).toBeTruthy();

    fireEvent.press(screen.getByTestId('collect-stars-button'));
    expect(navigation.goBack).toHaveBeenCalled();
    expect(navigation.navigate).not.toHaveBeenCalled();
    randomSpy.mockRestore();
  });
});
