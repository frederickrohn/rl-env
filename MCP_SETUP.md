# MCP HTTP Server Setup Guide

This guide explains how to use the MCP HTTP server for RunRL integration.

## Quick Start

### 1. Start the MCP HTTP Server

```bash
cd backend
npm run mcp:http
```

The server will start on `http://localhost:8080`

### 2. Test the Server

**Health Check:**
```bash
curl http://localhost:8080/health
```

**List Tools:**
```bash
curl -X POST http://localhost:8080/mcp \
  -H "Content-Type: application/json" \
  -H "X-Session-ID: test-session-1" \
  -d '{"method": "tools/list", "params": {}}'
```

**Initialize Task:**
```bash
curl -X POST http://localhost:8080/mcp \
  -H "Content-Type: application/json" \
  -H "X-Session-ID: test-session-1" \
  -d '{"method": "tools/call", "params": {"name": "init-task", "arguments": {"taskId": "sum_function_basic"}}}'
```

**Submit Code:**
```bash
curl -X POST http://localhost:8080/mcp \
  -H "Content-Type: application/json" \
  -H "X-Session-ID: test-session-1" \
  -d '{"method": "tools/call", "params": {"name": "submit-code", "arguments": {"code": "export function sum(arr: number[]): number { return arr.reduce((a, b) => a + b, 0); }"}}}'
```

### 3. Generate Dataset

```bash
cd backend
npm run generate-dataset
```

This creates `datasets/vitest_coding_train.jsonl` with training tasks.

### 4. Configure RunRL

Use the `mcp-config.json` file to configure RunRL:

```json
{
  "mcpServers": {
    "VitestServer": {
      "url": "http://localhost:8080/mcp",
      "transport": "http"
    }
  }
}
```

## Architecture

### Session Management

- Each RL episode gets a unique session ID
- Sessions are stored in `backend/src/exercises/sessions/{sessionId}/`
- Each session has its own `buggy.ts`, `buggy.test.ts`, and `buggy.original.ts`
- Sessions expire after 30 minutes of inactivity

### MCP Tools

1. **init-task**: Initialize a task session
   - Input: `{ taskId: string }`
   - Creates session directory and copies exercise files
   - Returns initial observation

2. **submit-code**: Submit code and get test results
   - Input: `{ code: string }`
   - Writes code to session file
   - Runs Vitest tests
   - Returns: `{ observation, reward, done, testsPassed, testsFailed, step, info }`

### File Structure

```
backend/
├── src/
│   ├── env/
│   │   ├── sessionState.ts      # Session management
│   │   ├── state.ts             # Session-aware state
│   │   ├── reset.ts             # Session-aware reset
│   │   ├── step.ts              # Session-aware step
│   │   ├── runTests.ts          # Session-aware test runner
│   │   └── filePaths.ts         # Session-aware file paths
│   ├── exercises/
│   │   ├── manifest.json        # Exercise manifest
│   │   ├── buggy.ts             # Source exercise files
│   │   ├── buggy.original.ts
│   │   ├── buggy.test.ts
│   │   └── sessions/            # Per-session directories
│   │       └── {sessionId}/
│   └── mcp-http-server.ts      # MCP HTTP server
└── scripts/
    └── generate-dataset.ts      # Dataset generator

datasets/
└── vitest_coding_train.jsonl    # Generated training dataset

mcp-config.json                   # MCP client configuration
```

## Session ID Extraction

The server extracts session IDs from (in order):
1. HTTP header: `X-Session-ID` or `MCP-Session-ID`
2. Query parameter: `?sessionId=...`
3. Request body: `meta.sessionId`
4. Default: `"default"` (for testing)

## Python Environment Wrapper

Create `python-env/CodingWithVitestEnv.py` following RunRL's tutorial pattern:

```python
class CodingWithVitestEnv:
    def __init__(self):
        self.mcp = None  # Set by RunRL
        self.server_id = "VitestServer"
        self.session_id = None
        self.task_id = None
    
    def setup(self, **state):
        self.server_id = state.get("server_id", "VitestServer")
        self.task_id = state["task_id"]
        self.session_id = state.get("session_id", f"session_{self.task_id}")
        
        # Initialize task
        result = self.mcp.call_tool(
            self.server_id,
            "init-task",
            {"taskId": self.task_id},
            headers={"X-Session-ID": self.session_id}
        )
        
        return state.get("prompt", "Fix the code to pass all tests.")
    
    def step(self, action: str):
        # Submit code
        result = self.mcp.call_tool(
            self.server_id,
            "submit-code",
            {"code": action},
            headers={"X-Session-ID": self.session_id}
        )
        
        # Parse response
        content = result.get("content", [{}])[0].get("text", "{}")
        data = json.loads(content)
        
        observation = data.get("observation", "")
        reward = float(data.get("reward", 0.0))
        done = bool(data.get("done", False))
        
        return observation, reward, done, {"info": data.get("info", {})}
```

## Troubleshooting

### Server won't start
- Check if port 8080 is available
- Verify dependencies: `npm install`

### Tests not running
- Check session directory exists: `backend/src/exercises/sessions/{sessionId}/`
- Verify test files are copied correctly
- Check Vitest is installed: `npm list vitest`

### Session isolation issues
- Each session should have its own directory
- Check session IDs are unique
- Verify file paths in session state

## Next Steps

1. Create Python environment wrapper (see above)
2. Test with RunRL
3. Add more exercises to `manifest.json`
4. Customize reward functions if needed

