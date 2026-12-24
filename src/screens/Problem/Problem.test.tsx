import { act, fireEvent, render, screen } from '@testing-library/react-native';

import TestAppWrapper from '@/../__mocks__/TestAppWrapper';

import { Problem } from './Problem';
import {
  MINI_GAME_LAUNCH_DELAY_MS,
  STAR_REWARD_COUNT_MS,
  STAR_REWARD_START_DELAY_MS,
} from './starRewards';

jest.mock('@/helper', () => ({
  generateMathProblem: () => ({
    answer: 8,
    level: 'veryEasy',
    num1: 2,
    num2: 4,
    operatorSign: 'x',
    problem: '2 x 4',
  }),
}));

const mockPractice = {
  answer: '',
  lastMiniGameMathStars: 0,
  math: undefined as
    | {
        answer: number;
        level: string;
        num1: number;
        num2: number;
        operatorSign: string;
        problem: string;
      }
    | undefined,
  mathStars: 0,
  pendingMiniGameStars: undefined as number | undefined,
  stars: 0,
  trophies: 0,
};

const mockClearMiniGameReward = jest.fn(() => {
  mockPractice.pendingMiniGameStars = undefined;
});

const mockUpdatePracticeSession = jest.fn(
  (next: Partial<typeof mockPractice>) => {
    Object.assign(mockPractice, next);
  },
);

jest.mock('@/store/AppContext', () => ({
  useAppContext: () => ({
    clearMiniGameReward: mockClearMiniGameReward,
    resetPracticeSession: jest.fn(),
    state: {
      level: 'veryEasy',
      name: '',
      operators: {
        add: false,
        div: false,
        mul: true,
        sub: false,
      },
      practice: mockPractice,
      stars: mockPractice.stars,
    },
    updateLevel: jest.fn(),
    updateName: jest.fn(),
    updateOperators: jest.fn(),
    updatePracticeSession: mockUpdatePracticeSession,
    updateStars: jest.fn(),
  }),
}));

const navigation = {
  addListener: jest.fn(
    (event: string, callback: (payload?: unknown) => void) => {
      if (event === 'transitionEnd') {
        callback({ data: { closing: false } });
      }
      return jest.fn();
    },
  ),
  goBack: jest.fn(),
  push: jest.fn(),
  setParams: jest.fn(),
};

const renderProblem = () =>
  render(
    <TestAppWrapper>
      <Problem
        navigation={navigation as never}
        route={{ key: 'problem', name: 'problem' } as never}
      />
    </TestAppWrapper>,
  );

const answerCorrectProblem = () => {
  fireEvent.press(screen.getByLabelText('8'));
  fireEvent.press(screen.getByLabelText('Submit'));
  act(() => {
    jest.advanceTimersByTime(2600);
  });
};

describe('Problem screen', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    navigation.addListener.mockClear();
    navigation.goBack.mockClear();
    navigation.push.mockClear();
    navigation.setParams.mockClear();
    mockClearMiniGameReward.mockClear();
    mockUpdatePracticeSession.mockClear();
    mockPractice.answer = '';
    mockPractice.lastMiniGameMathStars = 0;
    mockPractice.math = undefined;
    mockPractice.mathStars = 0;
    mockPractice.pendingMiniGameStars = undefined;
    mockPractice.stars = 0;
    mockPractice.trophies = 0;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('renders the equation card, keypad, and score badges', () => {
    renderProblem();

    expect(screen.getByTestId('problem-num1').props.children).toBe(2);
    expect(screen.getByTestId('problem-num2').props.children).toBe(4);
    expect(screen.getByTestId('problem-operator').props.children).toBe('×');
    expect(screen.getByTestId('trophy-count').props.children).toBe(0);
    expect(screen.getByTestId('star-count').props.children).toBe(0);
    expect(screen.getByLabelText('Submit')).toBeTruthy();
  });

  test('types, deletes, and keeps the existing answer flow', () => {
    renderProblem();

    fireEvent.press(screen.getByLabelText('1'));
    fireEvent.press(screen.getByLabelText('2'));
    expect(screen.getByTestId('answer-text').props.children).toBe('12');

    fireEvent.press(screen.getByLabelText('Delete'));
    expect(screen.getByTestId('answer-text').props.children).toBe('1');
  });

  test('keeps leading zeros on the keypad', () => {
    renderProblem();

    fireEvent.press(screen.getByLabelText('0'));
    expect(screen.getByTestId('answer-text').props.children).toBe('0');

    fireEvent.press(screen.getByLabelText('4'));
    fireEvent.press(screen.getByLabelText('0'));
    expect(screen.getByTestId('answer-text').props.children).toBe('040');
  });

  test('opens the hidden messenger for Dad without scoring the PIN', () => {
    renderProblem();

    fireEvent.press(screen.getByLabelText('0'));
    fireEvent.press(screen.getByLabelText('4'));
    fireEvent.press(screen.getByLabelText('0'));
    fireEvent.press(screen.getByLabelText('5'));

    expect(navigation.push).toHaveBeenCalledWith('messenger', {
      pin: '0405',
      role: 'dad',
    });
    expect(screen.getByTestId('answer-text').props.children).toBe('');
    expect(screen.getByTestId('star-count').props.children).toBe(0);
  });

  test('opens the hidden messenger for Daughter without scoring the PIN', () => {
    renderProblem();

    fireEvent.press(screen.getByLabelText('0'));
    fireEvent.press(screen.getByLabelText('5'));
    fireEvent.press(screen.getByLabelText('0'));
    fireEvent.press(screen.getByLabelText('4'));

    expect(navigation.push).toHaveBeenCalledWith('messenger', {
      pin: '0504',
      role: 'daughter',
    });
    expect(screen.getByTestId('answer-text').props.children).toBe('');
  });

  test('returns to the previous screen from the back button', () => {
    renderProblem();

    fireEvent.press(screen.getByLabelText('Back'));
    expect(navigation.goBack).toHaveBeenCalled();
  });

  test('launches Bubble Pop after 10 math stars', () => {
    renderProblem();

    for (let index = 0; index < 9; index += 1) {
      answerCorrectProblem();
    }

    expect(screen.getByTestId('star-count').props.children).toBe(9);
    expect(navigation.push).not.toHaveBeenCalled();

    answerCorrectProblem();
    expect(screen.getByTestId('star-count').props.children).toBe(10);
    expect(screen.getByTestId('trophy-count').props.children).toBe(1);
    expect(navigation.push).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(MINI_GAME_LAUNCH_DELAY_MS);
    });

    expect(navigation.push).toHaveBeenCalledWith('miniGame', {
      source: 'practice',
    });
  });

  test('does not relaunch Bubble Pop when bonus stars are added', () => {
    mockPractice.stars = 10;
    mockPractice.mathStars = 10;
    mockPractice.trophies = 1;
    mockPractice.lastMiniGameMathStars = 10;

    const { rerender } = renderProblem();
    expect(screen.getByTestId('star-count').props.children).toBe(10);

    mockPractice.pendingMiniGameStars = 5;
    rerender(
      <TestAppWrapper>
        <Problem
          navigation={navigation as never}
          route={{ key: 'problem', name: 'problem' } as never}
        />
      </TestAppWrapper>,
    );

    expect(screen.queryByTestId('star-reward-celebration')).toBeNull();
    expect(screen.getByTestId('star-count').props.children).toBe(10);

    act(() => {
      jest.advanceTimersByTime(STAR_REWARD_START_DELAY_MS);
    });

    expect(screen.getByTestId('star-reward-banner').props.children).toEqual([
      '+',
      5,
      ' ★',
    ]);

    act(() => {
      jest.advanceTimersByTime(STAR_REWARD_COUNT_MS + 50);
    });

    expect(screen.getByTestId('star-count').props.children).toBe(15);
    expect(navigation.push).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(MINI_GAME_LAUNCH_DELAY_MS + 2000);
    });
    expect(navigation.push).not.toHaveBeenCalled();
  });

  test('returns cleanly without a celebration when no stars were earned', () => {
    mockPractice.stars = 10;
    mockPractice.mathStars = 10;
    mockPractice.lastMiniGameMathStars = 10;

    const { rerender } = renderProblem();

    mockPractice.pendingMiniGameStars = 0;
    rerender(
      <TestAppWrapper>
        <Problem
          navigation={navigation as never}
          route={{ key: 'problem', name: 'problem' } as never}
        />
      </TestAppWrapper>,
    );

    act(() => {
      jest.advanceTimersByTime(STAR_REWARD_START_DELAY_MS + 50);
    });

    expect(screen.queryByTestId('star-reward-celebration')).toBeNull();
    expect(screen.getByTestId('star-count').props.children).toBe(10);
    expect(navigation.push).not.toHaveBeenCalled();
  });

  test('restores the math session after leaving for Bubble Pop', () => {
    mockPractice.answer = '8';
    mockPractice.math = {
      answer: 8,
      level: 'veryEasy',
      num1: 2,
      num2: 4,
      operatorSign: 'x',
      problem: '2 x 4',
    };
    mockPractice.mathStars = 10;
    mockPractice.stars = 10;
    mockPractice.trophies = 1;
    mockPractice.lastMiniGameMathStars = 10;

    renderProblem();

    expect(screen.getByTestId('star-count').props.children).toBe(10);
    expect(screen.getByTestId('trophy-count').props.children).toBe(1);
    expect(screen.getByTestId('answer-text').props.children).toBe('8');
    expect(screen.getByTestId('problem-num1').props.children).toBe(2);
    expect(screen.getByTestId('problem-operator').props.children).toBe('×');
  });
});
