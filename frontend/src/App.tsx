import { useEffect, useState } from "react";
import { resetEnv, getState, stepEnv } from "./api/envClient";
import "./App.css";

type EnvState = {
  code: string;
  testsPassed: number;
  testsFailed: number;
  lastOutput: string;
};

type StepResult = {
  state: EnvState;
  reward: number;
  done: boolean;
};

function App() {
  const [envState, setEnvState] = useState<EnvState | null>(null);
  const [editorText, setEditorText] = useState("");
  const [lastReward, setLastReward] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await resetEnv();
      const state = await getState();
      setEnvState(state);
      setEditorText(state.code);
      setLoading(false);
    })();
  }, []);

  async function handleReset() {
    setLoading(true);
    await resetEnv();
    const state = await getState();
    setEnvState(state);
    setEditorText(state.code);
    setLastReward(null);
    setDone(false);
    setLoading(false);
  }

  async function handleStep() {
    if (!envState) return;
    setLoading(true);
    const result: StepResult = await stepEnv(editorText);
    setEnvState(result.state);
    setLastReward(result.reward);
    setDone(result.done);
    setLoading(false);
  }

  if (!envState) return <div className="loading">Loading environment…</div>;

  return (
    <div className="app-container">
      <div className="header">
        <h1>RL Coding Environment Simulator</h1>
      </div>
      <div className="main-content">
        <div className="editor-panel">
          <div className="panel-header">
            <h2>Code Editor</h2>
          </div>
          <textarea
            className="code-editor"
            value={editorText}
            onChange={(e) => setEditorText(e.target.value)}
            disabled={loading}
          />
          <div className="button-group">
            <button onClick={handleReset} disabled={loading}>
              🔄 Reset Environment
            </button>
            <button onClick={handleStep} disabled={loading}>
              ▶️ Apply Edit (Step)
            </button>
          </div>
        </div>
        <div className="state-panel">
          <div className="panel-header">
            <h2>Environment State</h2>
          </div>
          <div className="state-info">
            <div className="state-item">
              <span className="label">Tests Passed:</span>
              <span className="value success">{envState.testsPassed}</span>
            </div>
            <div className="state-item">
              <span className="label">Tests Failed:</span>
              <span className="value error">{envState.testsFailed}</span>
            </div>
            <div className="state-item">
              <span className="label">Last Reward:</span>
              <span className="value">{lastReward ?? "N/A"}</span>
            </div>
            <div className="state-item">
              <span className="label">Done:</span>
              <span className={`value ${done ? "success" : ""}`}>
                {done ? "Yes ✅" : "No"}
              </span>
            </div>
          </div>
          <div className="test-output-section">
            <h3>Test Output</h3>
            <pre className="test-output">
              {envState.lastOutput || "(no test output yet)"}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

