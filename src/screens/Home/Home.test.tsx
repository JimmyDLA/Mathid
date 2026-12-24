import { fireEvent, render, screen } from '@testing-library/react-native';

import TestAppWrapper from '@/../__mocks__/TestAppWrapper';
import { AppProvider } from '@/store/AppContext';

import { Home } from './Home';

const navigation = {
  push: jest.fn(),
};

const renderHome = () =>
  render(
    <TestAppWrapper>
      <AppProvider>
        <Home
          navigation={navigation as never}
          route={{ key: 'home', name: 'home' } as never}
        />
      </AppProvider>
    </TestAppWrapper>,
  );

describe('Home screen', () => {
  beforeEach(() => {
    navigation.push.mockClear();
  });

  test('renders level, operator, mini game, and start controls', () => {
    renderHome();

    expect(screen.getByText('Choose Level')).toBeTruthy();
    expect(screen.getByText('Very Easy')).toBeTruthy();
    expect(screen.getByText('Easy')).toBeTruthy();
    expect(screen.getByText('Medium')).toBeTruthy();
    expect(screen.getByText('Hard')).toBeTruthy();
    expect(screen.getByText('Very Hard')).toBeTruthy();
    expect(screen.getByText('Choose Any Operator')).toBeTruthy();
    expect(screen.getByLabelText('Mini Game')).toBeTruthy();
    expect(screen.getByLabelText('Start')).toBeTruthy();
  });

  test('starts practice after choosing a level and operator', () => {
    renderHome();

    fireEvent.press(screen.getByLabelText('Start'));
    expect(navigation.push).not.toHaveBeenCalled();

    fireEvent.press(screen.getByLabelText('Very Easy'));
    fireEvent.press(screen.getByLabelText('Multiply'));
    fireEvent.press(screen.getByLabelText('Start'));

    expect(navigation.push).toHaveBeenCalledWith('problem');
  });

  test('opens the mini game from the home screen', () => {
    renderHome();

    fireEvent.press(screen.getByLabelText('Mini Game'));

    expect(navigation.push).toHaveBeenCalledWith('miniGame');
  });
});
