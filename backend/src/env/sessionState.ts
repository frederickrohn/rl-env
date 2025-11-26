import path from "path";
import type { EnvObservation } from "./types";

export interface SessionState {
  sessionId: string;
  taskId?: string;
  
  // Episode tracking
  stepCount: number;
  lastPassCount: number;
  maxSteps: number;
  
  // Test results
  lastTestState: {
    testsPassed: number;
    testsFailed: number;
    lastOutput: string;
  };
  
  // File paths (per-session)
  buggyFile: string;
  buggyOriginalFile: string;
  buggyTestFile: string;
  sessionDir: string;
  
  // Metadata
  createdAt: Date;
  lastActivity: Date;
}

// Session storage (in-memory)
const _sessionState: Map<string, SessionState> = new Map();

// Session timeout (30 minutes)
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

/**
 * Get session state by session ID
 */
export function getSessionState(sessionId: string): SessionState | undefined {
  return _sessionState.get(sessionId);
}

/**
 * Create a new session state
 */
export function createSession(
  sessionId: string,
  taskId: string,
  sessionDir: string,
  buggyFile: string,
  buggyOriginalFile: string,
  buggyTestFile: string,
  maxSteps: number = 10
): SessionState {
  const state: SessionState = {
    sessionId,
    taskId,
    stepCount: 0,
    lastPassCount: 0,
    maxSteps,
    lastTestState: {
      testsPassed: 0,
      testsFailed: 0,
      lastOutput: ""
    },
    buggyFile,
    buggyOriginalFile,
    buggyTestFile,
    sessionDir,
    createdAt: new Date(),
    lastActivity: new Date()
  };
  
  _sessionState.set(sessionId, state);
  return state;
}

/**
 * Get or create session state
 */
export function getOrCreateSession(
  sessionId: string,
  taskId: string,
  sessionDir: string,
  buggyFile: string,
  buggyOriginalFile: string,
  buggyTestFile: string,
  maxSteps: number = 10
): SessionState {
  const existing = getSessionState(sessionId);
  if (existing) {
    existing.lastActivity = new Date();
    return existing;
  }
  
  return createSession(
    sessionId,
    taskId,
    sessionDir,
    buggyFile,
    buggyOriginalFile,
    buggyTestFile,
    maxSteps
  );
}

/**
 * Update session state
 */
export function updateSessionState(
  sessionId: string,
  updates: Partial<SessionState>
): void {
  const state = _sessionState.get(sessionId);
  if (state) {
    Object.assign(state, updates);
    state.lastActivity = new Date();
  }
}

/**
 * Delete a session
 */
export function deleteSession(sessionId: string): boolean {
  return _sessionState.delete(sessionId);
}

/**
 * Clean up expired sessions
 */
export function cleanupExpiredSessions(): number {
  const now = Date.now();
  let cleaned = 0;
  
  for (const [sessionId, state] of _sessionState.entries()) {
    const age = now - state.lastActivity.getTime();
    if (age > SESSION_TIMEOUT_MS) {
      _sessionState.delete(sessionId);
      cleaned++;
    }
  }
  
  return cleaned;
}

/**
 * Get all active session IDs
 */
export function getActiveSessionIds(): string[] {
  return Array.from(_sessionState.keys());
}

