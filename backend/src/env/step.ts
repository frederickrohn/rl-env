import fs from "fs/promises";
import { BUGGY_FILE } from "./filePaths";
import { runTests } from "./runTests";
import type { StepAction, StepResult } from "./types";
import { getEnvState } from "./state";

export async function stepEnv(action: StepAction): Promise<StepResult> {
  await fs.writeFile(BUGGY_FILE, action.newCode, "utf8");
  const { testsPassed, testsFailed } = await runTests();
  const reward = testsPassed; // simple reward
  const done = testsFailed === 0;
  const state = await getEnvState();
  return { state, reward, done };
}

