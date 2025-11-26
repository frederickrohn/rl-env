import path from "path";
import fs from "fs/promises";

export const EXERCISE_DIR = path.join(__dirname, "..", "exercises");
export const SESSIONS_DIR = path.join(EXERCISE_DIR, "sessions");

// Legacy paths (for backward compatibility with frontend)
export const BUGGY_FILE = path.join(EXERCISE_DIR, "buggy.ts");
export const BUGGY_ORIGINAL_FILE = path.join(EXERCISE_DIR, "buggy.original.ts");

/**
 * Get file paths for a specific session
 */
export function getSessionFilePaths(sessionId: string): {
  sessionDir: string;
  buggyFile: string;
  buggyOriginalFile: string;
  buggyTestFile: string;
} {
  const sessionDir = path.join(SESSIONS_DIR, sessionId);
  
  return {
    sessionDir,
    buggyFile: path.join(sessionDir, "buggy.ts"),
    buggyOriginalFile: path.join(sessionDir, "buggy.original.ts"),
    buggyTestFile: path.join(sessionDir, "buggy.test.ts")
  };
}

/**
 * Ensure session directory exists
 */
export async function ensureSessionDir(sessionId: string): Promise<string> {
  const { sessionDir } = getSessionFilePaths(sessionId);
  await fs.mkdir(sessionDir, { recursive: true });
  return sessionDir;
}

/**
 * Clean up session directory
 */
export async function cleanupSessionDir(sessionId: string): Promise<void> {
  const { sessionDir } = getSessionFilePaths(sessionId);
  try {
    await fs.rm(sessionDir, { recursive: true, force: true });
  } catch (error) {
    // Ignore errors if directory doesn't exist
  }
}

