import fs from "fs/promises";
import { BUGGY_FILE, BUGGY_ORIGINAL_FILE } from "./filePaths";
import { resetCounters } from "./state";

export async function resetEnv(): Promise<void> {
  const original = await fs.readFile(BUGGY_ORIGINAL_FILE, "utf8");
  await fs.writeFile(BUGGY_FILE, original, "utf8");
  resetCounters();
}

