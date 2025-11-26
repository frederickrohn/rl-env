import json
from typing import Any, Dict, Tuple


class CodingWithVitestEnv:
    """Gym-style wrapper for Vitest coding environment via MCP HTTP."""

    def __init__(self):
        self.mcp = None  # Set by RunRL harness during setup
        self.server_id = None
        self.session_id = None
        self.task_id = None
        self.done = False

    def setup(self, **state: Any) -> str:
        """Initialize environment from task state.

        Args:
            state: Task configuration containing:
                - server_id: MCP server identifier
                - task_id: Task identifier
                - prompt: Initial instruction for the agent
                - session_id: Optional session ID (or generate one)

        Returns:
            The initial observation (prompt text)
        """
        # Extract required configuration
        self.server_id = state.get("server_id", "VitestServer")
        self.task_id = state["task_id"]
        self.session_id = state.get("session_id", f"session_{self.task_id}_{id(self)}")

        # Initialize task via MCP HTTP
        result = self.mcp.call_tool(
            self.server_id,
            "init-task",
            {"taskId": self.task_id},
            headers={"X-Session-ID": self.session_id}
        )

        # Extract initial observation from result
        prompt = state.get("prompt", "Fix the code to pass all tests.")
        self.done = False

        return prompt

    def step(self, action: str) -> Tuple[str, float, bool, Dict[str, Any]]:
        """Execute one environment step.

        Args:
            action: Model-generated code (string)

        Returns:
            observation: Text observation
            reward: Scalar reward
            done: Episode complete flag
            info: Debugging info
        """
        # Submit code via MCP HTTP
        result = self.mcp.call_tool(
            self.server_id,
            "submit-code",
            {"code": action},
            headers={"X-Session-ID": self.session_id}
        )

        # Parse MCP response
        try:
            # Extract TextContent
            content = result.get("content", [{}])[0].get("text", "{}")
            data = json.loads(content)

            observation = data.get("observation", "")
            reward = float(data.get("reward", 0.0))
            done = bool(data.get("done", False))

            info = {
                "testsPassed": data.get("testsPassed", 0),
                "testsFailed": data.get("testsFailed", 0),
                "step": data.get("step", 0),
                "raw_result": result,
                "action": action
            }

            self.done = done

            return observation, reward, done, info

        except (json.JSONDecodeError, KeyError, IndexError) as e:
            # Handle errors gracefully
            error_msg = f"Error parsing MCP response: {str(e)}"
            return error_msg, 0.0, True, {"error": str(e), "raw_result": result}

