import { fireEvent, render, screen } from '@testing-library/react-native';

import TestAppWrapper from '@/../__mocks__/TestAppWrapper';

import { Problem } from './Problem';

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

jest.mock('@/store/AppContext', () => ({
  useAppContext: () => ({
    state: {
      level: 'veryEasy',
      name: '',
      operators: {
        add: false,
        div: false,
        mul: true,
        sub: false,
      },
      stars: 0,
    },
    updateLevel: jest.fn(),
    updateName: jest.fn(),
    updateOperators: jest.fn(),
    updateStars: jest.fn(),
  }),
}));

const navigation = {
  goBack: jest.fn(),
  push: jest.fn(),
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

describe('Problem screen', () => {
  beforeEach(() => {
    navigation.goBack.mockClear();
    navigation.push.mockClear();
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

  test('returns to the previous screen from the back button', () => {
    renderProblem();

    fireEvent.press(screen.getByLabelText('Back'));
    expect(navigation.goBack).toHaveBeenCalled();
  });
});
