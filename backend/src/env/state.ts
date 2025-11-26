import fs from "fs/promises";
import type { EnvObservation } from "./types";
import { getSessionState, updateSessionState } from "./sessionState";

const MAX_STEPS = 10;

/**
 * Update test state for a session
 */
export function updateLastTestState(
  sessionId: string,
  partial: {
    testsPassed?: number;
    testsFailed?: number;
    lastOutput?: string;
  }
): void {
  const state = getSessionState(sessionId);
  if (state) {
    updateSessionState(sessionId, {
      lastTestState: {
        ...state.lastTestState,
        ...partial
      }
    });
  }
}

/**
 * Reset counters for a session
 */
export function resetCounters(sessionId: string): void {
  const state = getSessionState(sessionId);
  if (state) {
    updateSessionState(sessionId, {
      stepCount: 0,
      lastPassCount: 0,
      lastTestState: {
        testsPassed: 0,
        testsFailed: 0,
        lastOutput: ""
      }
    });
  }
}

/**
 * Increment step count for a session
 */
export function incrementStep(sessionId: string): void {
  const state = getSessionState(sessionId);
  if (state) {
    updateSessionState(sessionId, {
      stepCount: state.stepCount + 1
    });
  }
}

/**
 * Get step count for a session
 */
export function getStepCount(sessionId: string): number {
  const state = getSessionState(sessionId);
  return state?.stepCount ?? 0;
}

/**
 * Get last pass count for a session
 */
export function getLastPassCount(sessionId: string): number {
  const state = getSessionState(sessionId);
  return state?.lastPassCount ?? 0;
}

/**
 * Set last pass count for a session
 */
export function setLastPassCount(sessionId: string, count: number): void {
  updateSessionState(sessionId, { lastPassCount: count });
}

/**
 * Get max steps (constant)
 */
export function getMaxSteps(): number {
  return MAX_STEPS;
}

/**
 * Get observation for a session
 */
export async function getObservation(sessionId: string): Promise<EnvObservation> {
  const state = getSessionState(sessionId);
  if (!state) {
    throw new Error(`Session not found: ${sessionId}`);
  }
  
  const fileContents = await fs.readFile(state.buggyFile, "utf8");
  return {
    fileContents,
    ...state.lastTestState
  };
}

