export type MathOperator = 'add' | 'sub' | 'mul' | 'div';

export type MathProblem = {
  answer: number;
  level: string;
  num1: number;
  num2: number;
  operatorSign: string;
  problem: string;
};

export declare const generateMathProblem: (
  level: string,
  operations: MathOperator[],
) => MathProblem;
