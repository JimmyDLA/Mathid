import type { PropsWithChildren } from 'react';

import React, { createContext, useContext, useState } from 'react';

export type OperatorMap = {
  add: boolean;
  sub: boolean;
  mul: boolean;
  div: boolean;
};

type AppState = {
  name: string;
  level: string;
  operators: OperatorMap;
  stars: number;
};

type AppContextValue = {
  state: AppState;
  updateName: (name: string) => void;
  updateLevel: (level: string) => void;
  updateOperators: (operators: OperatorMap) => void;
  updateStars: (stars: number) => void;
};

const initialState: AppState = {
  name: '',
  level: '',
  operators: {
    add: false,
    sub: false,
    mul: false,
    div: false,
  },
  stars: 0,
};

const AppContext = createContext<AppContextValue>({
  state: initialState,
  updateName: () => undefined,
  updateLevel: () => undefined,
  updateOperators: () => undefined,
  updateStars: () => undefined,
});

export const AppProvider = ({ children }: PropsWithChildren) => {
  const [state, setState] = useState(initialState);

  const updateName = (name: string) => {
    setState((prevState) => ({ ...prevState, name }));
  };

  const updateLevel = (level: string) => {
    setState((prevState) => ({ ...prevState, level }));
  };

  const updateOperators = (operators: OperatorMap) => {
    setState((prevState) => ({ ...prevState, operators }));
  };

  const updateStars = (stars: number) => {
    setState((prevState) => ({ ...prevState, stars }));
  };

  return (
    <AppContext.Provider
      value={{ state, updateName, updateLevel, updateOperators, updateStars }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
