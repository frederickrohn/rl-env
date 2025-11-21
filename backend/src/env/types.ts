export type EnvObservation = {
  fileContents: string;
  testsPassed: number;
  testsFailed: number;
  lastOutput: string;
};

export type StepAction = {
  newCode: string;
};

export type StepResult = {
  observation: EnvObservation;
  reward: number;
  done: boolean;
  truncated: boolean;
  info: {
    step: number;
    testsPassed: number;
    testsFailed: number;
  };
};

