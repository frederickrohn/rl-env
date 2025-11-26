# Python Environment Wrapper for RunRL

This directory contains the Python environment wrapper and launch script for training RL agents on coding tasks.

## Files

- `CodingWithVitestEnv.py` - Gym-style environment wrapper that connects to the MCP server
- `launch_run.py` - Script to upload files and launch a training run
- `requirements.txt` - Python dependencies

## Setup

### 1. Install Dependencies

```bash
# macOS/Linux - use pip3 or python3 -m pip
pip3 install -r requirements.txt
# OR
python3 -m pip install -r requirements.txt
```

### 2. Set API Key

```bash
export RUNRL_API_KEY="your_api_key_here"
```

### 3. Start MCP Server

In the `backend/` directory:
```bash
npm run mcp:http
```

### 4. Expose MCP Server with ngrok

In a new terminal:
```bash
ngrok http 8080
```

Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)

### 5. Update Configuration

Update `mcp-config.json` in the project root with your ngrok URL:
```json
{
  "mcpServers": {
    "VitestServer": {
      "url": "https://your-ngrok-url.ngrok.io/mcp",
      "transport": "http"
    }
  }
}
```

### 6. Launch Training Run

```bash
python launch_run.py
```

## Testing Locally First

Before launching a full training run, test that your MCP server is accessible:

```bash
# Test through ngrok
curl -X POST https://your-ngrok-url.ngrok.io/mcp \
  -H "Content-Type: application/json" \
  -H "X-Session-ID: test-session" \
  -d '{"method": "tools/list", "params": {}}'
```

## Troubleshooting

- **Connection errors**: Make sure ngrok is running and the URL is correct
- **API key errors**: Verify `RUNRL_API_KEY` is set correctly
- **File upload errors**: Check that dataset and environment files exist
- **MCP errors**: Verify MCP server is running and accessible through ngrok

