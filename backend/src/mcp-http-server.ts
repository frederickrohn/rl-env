import express from "express";
import cors from "cors";
import { resetEnv } from "./env/reset";
import { getObservation } from "./env/state";
import { stepEnv } from "./env/step";
import { cleanupExpiredSessions } from "./env/sessionState";
import type { StepAction } from "./env/types";

const app = express();
app.use(cors());
app.use(express.json());

/**
 * Extract session ID from request
 * Checks headers, query params, or body
 */
function extractSessionId(req: express.Request): string {
  // Try header first
  const headerSessionId = req.headers["x-session-id"] || 
                          req.headers["mcp-session-id"];
  if (headerSessionId && typeof headerSessionId === "string") {
    return headerSessionId;
  }
  
  // Try query param
  const querySessionId = req.query.sessionId;
  if (querySessionId && typeof querySessionId === "string") {
    return querySessionId;
  }
  
  // Try body meta
  const bodySessionId = (req.body as any)?.meta?.sessionId;
  if (bodySessionId && typeof bodySessionId === "string") {
    return bodySessionId;
  }
  
  // Generate default session ID (for testing)
  return "default";
}

/**
 * Handle tool calls
 */
async function handleToolCall(
  sessionId: string,
  toolName: string,
  args: any
): Promise<any> {
  if (toolName === "init-task") {
    const { taskId } = args;
    if (!taskId) {
      throw new Error("Missing required parameter: taskId");
    }
    
    await resetEnv(sessionId, taskId);
    const observation = await getObservation(sessionId);
    
    return {
      observation: observation.fileContents,
      taskId,
      sessionId,
      message: "Task initialized successfully"
    };
  }
  
  if (toolName === "submit-code") {
    const { code } = args;
    if (!code || typeof code !== "string") {
      throw new Error("Missing required parameter: code");
    }
    
    const result = await stepEnv(sessionId, { newCode: code });
    
    return {
      observation: JSON.stringify(result.observation),
      reward: result.reward,
      done: result.done,
      truncated: result.truncated,
      testsPassed: result.info.testsPassed,
      testsFailed: result.info.testsFailed,
      step: result.info.step,
      info: result.info
    };
  }
  
  throw new Error(`Unknown tool: ${toolName}`);
}

/**
 * Main MCP endpoint
 */
app.post("/mcp", async (req, res) => {
  try {
    const { method, params } = req.body;
    const sessionId = extractSessionId(req);
    
    if (method === "tools/list") {
      // List available tools
      res.json({
        tools: [
          {
            name: "init-task",
            description: "Initialize a coding task session. Loads the exercise files and prepares the environment.",
            inputSchema: {
              type: "object",
              properties: {
                taskId: {
                  type: "string",
                  description: "Task identifier (e.g., 'sum_function_basic')"
                }
              },
              required: ["taskId"]
            }
          },
          {
            name: "submit-code",
            description: "Submit code and get test results. Runs Vitest tests and returns reward, observation, and done status.",
            inputSchema: {
              type: "object",
              properties: {
                code: {
                  type: "string",
                  description: "The code to test (e.g., function implementation)"
                }
              },
              required: ["code"]
            }
          }
        ]
      });
      return;
    }
    
    if (method === "tools/call") {
      const { name, arguments: args } = params || {};
      
      if (!name) {
        return res.status(400).json({
          error: "Missing tool name"
        });
      }
      
      const result = await handleToolCall(sessionId, name, args || {});
      
      // Return MCP TextContent format
      res.json({
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2)
          }
        ]
      });
      return;
    }
    
    res.status(400).json({
      error: `Unknown method: ${method}`
    });
  } catch (error: any) {
    console.error("[MCP] Error:", error);
    res.status(500).json({
      error: error.message || "Internal server error",
      content: [
        {
          type: "text",
          text: JSON.stringify({ error: error.message })
        }
      ]
    });
  }
});

/**
 * Health check endpoint
 */
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "mcp-vitest-server" });
});

/**
 * Cleanup expired sessions periodically (every 5 minutes)
 */
setInterval(() => {
  const cleaned = cleanupExpiredSessions();
  if (cleaned > 0) {
    console.log(`[MCP] Cleaned up ${cleaned} expired sessions`);
  }
}, 5 * 60 * 1000);

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`MCP HTTP server running on http://localhost:${PORT}`);
  console.log(`MCP endpoint: http://localhost:${PORT}/mcp`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

