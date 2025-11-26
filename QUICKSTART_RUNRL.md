# Quick Start: Launch RunRL Training Run

## Prerequisites

1. ✅ MCP HTTP server implemented (`backend/src/mcp-http-server.ts`)
2. ✅ Dataset generated (`datasets/vitest_coding_train.jsonl`)
3. ✅ Python environment wrapper created (`python-env/CodingWithVitestEnv.py`)
4. ✅ Launch script created (`python-env/launch_run.py`)

## Step-by-Step Setup

### 1. Install Python Dependencies

```bash
cd python-env
# macOS/Linux - use pip3
pip3 install -r requirements.txt
# OR
python3 -m pip install -r requirements.txt
```

### 2. Get RunRL API Key

1. Sign up/login at RunRL dashboard
2. Generate an API key
3. Set it as environment variable:

```bash
export RUNRL_API_KEY="rl_your_api_key_here"
```

### 3. Start MCP Server

```bash
cd backend
npm run mcp:http
```

Server should start on `http://localhost:8080`

### 4. Install and Set Up ngrok

```bash
# Install ngrok (if not already installed)
# macOS: brew install ngrok
# Or download from https://ngrok.com/

# Sign up for free account at https://dashboard.ngrok.com/signup
# Get your authtoken from https://dashboard.ngrok.com/get-started/your-authtoken

# Install authtoken
ngrok config add-authtoken YOUR_AUTHTOKEN_HERE

# Start tunnel
ngrok http 8080
```

Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)

**Note:** Free ngrok URLs change each time you restart. For a stable URL, consider ngrok's paid plan or use a different tunneling solution.

### 5. Update MCP Configuration

Edit `mcp-config.json` in project root:

```json
{
  "mcpServers": {
    "VitestServer": {
      "url": "https://YOUR-NGROK-URL.ngrok.io/mcp",
      "transport": "http"
    }
  }
}
```

Replace `YOUR-NGROK-URL` with your actual ngrok URL.

### 6. Test MCP Server Through ngrok

```bash
curl -X POST https://YOUR-NGROK-URL.ngrok.io/mcp \
  -H "Content-Type: application/json" \
  -H "X-Session-ID: test-session" \
  -d '{"method": "tools/list", "params": {}}'
```

Should return list of tools.

### 7. Launch Training Run

```bash
cd python-env
python launch_run.py
```

## What Happens Next

1. Script uploads dataset and environment wrapper to RunRL
2. Creates a training run
3. RunRL connects to your MCP server via ngrok
4. Training begins - agent learns to fix code by passing tests

## Monitoring

The script will wait for completion. To check status manually:

```python
from runrl import RunRLClient

client = RunRLClient()
run = client.runs.get("RUN_ID")
print(run.status)

# View logs
for line in client.runs.stream_logs("RUN_ID"):
    print(line)
```

## Troubleshooting

### ngrok URL changes
- Free ngrok URLs change on restart
- Update `mcp-config.json` if you restart ngrok
- Consider paid ngrok for stable URLs

### MCP server not accessible
- Check ngrok is running: `curl http://localhost:4040/api/tunnels`
- Verify MCP server is running: `curl http://localhost:8080/health`
- Test through ngrok URL

### API errors
- Verify `RUNRL_API_KEY` is set: `echo $RUNRL_API_KEY`
- Check API key is valid in RunRL dashboard

### Environment wrapper errors
- Check that `CodingWithVitestEnv.py` is uploaded correctly
- Verify MCP server responds correctly to tool calls
- Check RunRL logs for detailed error messages

## Next Steps After First Run

- Add more exercises to `manifest.json`
- Regenerate dataset: `npm run generate-dataset`
- Experiment with different models
- Adjust reward functions
- Add more sophisticated test cases

