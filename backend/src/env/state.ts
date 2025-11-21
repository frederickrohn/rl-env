import fs from "fs/promises";
import { BUGGY_FILE } from "./filePaths";
import type { EnvObservation } from "./types";

const MAX_STEPS = 10;

let stepCount = 0;
let lastPassCount = 0;
let lastTestState = {
  testsPassed: 0,
  testsFailed: 0,
  lastOutput: ""
};

export function updateLastTestState(partial: Partial<typeof lastTestState>) {
  lastTestState = { ...lastTestState, ...partial };
}

export function resetCounters() {
  stepCount = 0;
  lastPassCount = 0;
}

export function incrementStep() {
  stepCount += 1;
}

export function getStepCount() {
  return stepCount;
}

export function getLastPassCount() {
  return lastPassCount;
}

export function setLastPassCount(count: number) {
  lastPassCount = count;
}

export function getMaxSteps() {
  return MAX_STEPS;
}

export async function getObservation(): Promise<EnvObservation> {
  const fileContents = await fs.readFile(BUGGY_FILE, "utf8");
  return {
    fileContents,
    ...lastTestState
  };
}

