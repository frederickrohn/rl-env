import fs from "fs/promises";
import { BUGGY_FILE } from "./filePaths";
import { runTests } from "./runTests";
import type { StepAction, StepResult } from "./types";
import { 
  getObservation, 
  incrementStep, 
  getStepCount, 
  getLastPassCount, 
  setLastPassCount,
  getMaxSteps 
} from "./state";

export async function stepEnv(action: StepAction): Promise<StepResult> {
  await fs.writeFile(BUGGY_FILE, action.newCode, "utf8");
  
  const { testsPassed, testsFailed } = await runTests();
  
  const reward = testsPassed - getLastPassCount();
  setLastPassCount(testsPassed);
  
  incrementStep();
  const step = getStepCount();
  
  const done = testsFailed === 0;
  const truncated = !done && step >= getMaxSteps();
  
  const observation = await getObservation();
  
  const info = {
    step,
    testsPassed,
    testsFailed
  };
  
  return { observation, reward, done, truncated, info };
}

