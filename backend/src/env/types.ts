export type EnvState = {
  code: string;
  testsPassed: number;
  testsFailed: number;
  lastOutput: string;
};

export type StepAction = {
  newCode: string;
};

export type StepResult = {
  state: EnvState;
  reward: number;
  done: boolean;
};

