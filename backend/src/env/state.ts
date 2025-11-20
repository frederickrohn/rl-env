import fs from "fs/promises";
import { BUGGY_FILE } from "./filePaths";
import type { EnvState } from "./types";

// naive in-memory cache for last test result
let lastState: Omit<EnvState, "code"> = {
  testsPassed: 0,
  testsFailed: 0,
  lastOutput: ""
};

export function updateLastTestState(partial: Partial<typeof lastState>) {
  lastState = { ...lastState, ...partial };
}

export async function getEnvState(): Promise<EnvState> {
  const code = await fs.readFile(BUGGY_FILE, "utf8");
  return {
    code,
    ...lastState
  };
}

