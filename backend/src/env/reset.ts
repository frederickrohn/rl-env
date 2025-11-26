import fs from "fs/promises";
import path from "path";
import { 
  EXERCISE_DIR, 
  getSessionFilePaths, 
  ensureSessionDir 
} from "./filePaths";
import { resetCounters } from "./state";
import { 
  getOrCreateSession, 
  deleteSession 
} from "./sessionState";

/**
 * Reset environment for a session
 * Creates session directory and copies exercise files
 */
export async function resetEnv(
  sessionId: string,
  taskId: string = "sum_function_basic"
): Promise<void> {
  // Ensure session directory exists
  await ensureSessionDir(sessionId);
  
  // Get session file paths
  const { sessionDir, buggyFile, buggyOriginalFile, buggyTestFile } = 
    getSessionFilePaths(sessionId);
  
  // Paths to source exercise files
  const sourceBuggyFile = path.join(EXERCISE_DIR, "buggy.ts");
  const sourceOriginalFile = path.join(EXERCISE_DIR, "buggy.original.ts");
  const sourceTestFile = path.join(EXERCISE_DIR, "buggy.test.ts");
  
  // Copy exercise files to session directory
  const [original, test] = await Promise.all([
    fs.readFile(sourceOriginalFile, "utf8"),
    fs.readFile(sourceTestFile, "utf8")
  ]);
  
  await Promise.all([
    fs.writeFile(buggyFile, original, "utf8"),
    fs.writeFile(buggyOriginalFile, original, "utf8"),
    fs.writeFile(buggyTestFile, test, "utf8")
  ]);
  
  // Create or reset session state
  getOrCreateSession(
    sessionId,
    taskId,
    sessionDir,
    buggyFile,
    buggyOriginalFile,
    buggyTestFile
  );
  
  // Reset counters
  resetCounters(sessionId);
}

