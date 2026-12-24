import type { PropsWithChildren } from 'react';
import type { MathProblem } from '@/helper';

import React, { createContext, useCallback, useContext, useState } from 'react';

export type OperatorMap = {
  add: boolean;
  sub: boolean;
  mul: boolean;
  div: boolean;
};

export type PracticeSession = {
  answer: string;
  lastMiniGameMathStars: number;
  math: MathProblem | undefined;
  mathStars: number;
  pendingMiniGameStars: number | undefined;
  stars: number;
  trophies: number;
};

type AppState = {
  level: string;
  name: string;
  operators: OperatorMap;
  practice: PracticeSession;
  stars: number;
};

type AppContextValue = {
  clearMiniGameReward: () => void;
  queueMiniGameReward: (earnedStars: number) => void;
  resetPracticeSession: () => void;
  state: AppState;
  updateLevel: (level: string) => void;
  updateName: (name: string) => void;
  updateOperators: (operators: OperatorMap) => void;
  updatePracticeSession: (practice: Partial<PracticeSession>) => void;
  updateStars: (stars: number) => void;
};

export const emptyPracticeSession: PracticeSession = {
  answer: '',
  lastMiniGameMathStars: 0,
  math: undefined,
  mathStars: 0,
  pendingMiniGameStars: undefined,
  stars: 0,
  trophies: 0,
};

const initialState: AppState = {
  level: '',
  name: '',
  operators: {
    add: false,
    div: false,
    mul: false,
    sub: false,
  },
  practice: emptyPracticeSession,
  stars: 0,
};

const AppContext = createContext<AppContextValue>({
  clearMiniGameReward: () => undefined,
  queueMiniGameReward: () => undefined,
  resetPracticeSession: () => undefined,
  state: initialState,
  updateLevel: () => undefined,
  updateName: () => undefined,
  updateOperators: () => undefined,
  updatePracticeSession: () => undefined,
  updateStars: () => undefined,
});

export const AppProvider = ({ children }: PropsWithChildren) => {
  const [state, setState] = useState(initialState);

  const updateName = useCallback((name: string) => {
    setState((prevState) => ({ ...prevState, name }));
  }, []);

  const updateLevel = useCallback((level: string) => {
    setState((prevState) => ({ ...prevState, level }));
  }, []);

  const updateOperators = useCallback((operators: OperatorMap) => {
    setState((prevState) => ({ ...prevState, operators }));
  }, []);

  const updateStars = useCallback((stars: number) => {
    setState((prevState) => ({
      ...prevState,
      practice: { ...prevState.practice, stars },
      stars,
    }));
  }, []);

  const updatePracticeSession = useCallback(
    (practice: Partial<PracticeSession>) => {
      setState((prevState) => {
        const nextPractice = { ...prevState.practice, ...practice };
        return {
          ...prevState,
          practice: nextPractice,
          stars: nextPractice.stars,
        };
      });
    },
    [],
  );

  const resetPracticeSession = useCallback(() => {
    setState((prevState) => ({
      ...prevState,
      practice: emptyPracticeSession,
      stars: 0,
    }));
  }, []);

  const queueMiniGameReward = useCallback((earnedStars: number) => {
    setState((prevState) => ({
      ...prevState,
      practice: {
        ...prevState.practice,
        pendingMiniGameStars: Math.max(0, earnedStars),
      },
    }));
  }, []);

  const clearMiniGameReward = useCallback(() => {
    setState((prevState) => ({
      ...prevState,
      practice: {
        ...prevState.practice,
        pendingMiniGameStars: undefined,
      },
    }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        clearMiniGameReward,
        queueMiniGameReward,
        resetPracticeSession,
        state,
        updateLevel,
        updateName,
        updateOperators,
        updatePracticeSession,
        updateStars,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
