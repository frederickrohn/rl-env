import fs from "fs/promises";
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
import { getSessionState } from "./sessionState";

/**
 * Execute a step for a specific session
 */
export async function stepEnv(
  sessionId: string,
  action: StepAction
): Promise<StepResult> {
  const state = getSessionState(sessionId);
  if (!state) {
    throw new Error(`Session not found: ${sessionId}`);
  }
  
  // Write code to session-specific file
  await fs.writeFile(state.buggyFile, action.newCode, "utf8");
  
  // Run tests for this session
  const { testsPassed, testsFailed } = await runTests(sessionId);
  
  // Calculate reward (improvement-based)
  const reward = testsPassed - getLastPassCount(sessionId);
  setLastPassCount(sessionId, testsPassed);
  
  // Increment step
  incrementStep(sessionId);
  const step = getStepCount(sessionId);
  
  // Check if done
  const done = testsFailed === 0;
  const truncated = !done && step >= getMaxSteps();
  
  // Get observation
  const observation = await getObservation(sessionId);
  
  const info = {
    step,
    testsPassed,
    testsFailed
  };
  
  return { observation, reward, done, truncated, info };
}

