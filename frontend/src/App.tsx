import { useEffect, useState } from "react";
import { resetEnv, getState, stepEnv } from "./api/envClient";
import "./App.css";

type EnvObservation = {
  fileContents: string;
  testsPassed: number;
  testsFailed: number;
  lastOutput: string;
};

type StepResult = {
  observation: EnvObservation;
  reward: number;
  done: boolean;
  truncated: boolean;
  info: {
    step: number;
    testsPassed: number;
    testsFailed: number;
  };
};

function App() {
  const [observation, setObservation] = useState<EnvObservation | null>(null);
  const [editorText, setEditorText] = useState("");
  const [lastReward, setLastReward] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const [stepCount, setStepCount] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await resetEnv();
      const obs = await getState();
      setObservation(obs);
      setEditorText(obs.fileContents);
      setLoading(false);
    })();
  }, []);

  async function handleReset() {
    setLoading(true);
    await resetEnv();
    const obs = await getState();
    setObservation(obs);
    setEditorText(obs.fileContents);
    setLastReward(null);
    setDone(false);
    setTruncated(false);
    setStepCount(0);
    setLoading(false);
  }

  async function handleStep() {
    if (!observation) return;
    setLoading(true);
    const result: StepResult = await stepEnv(editorText);
    setObservation(result.observation);
    setLastReward(result.reward);
    setDone(result.done);
    setTruncated(result.truncated);
    setStepCount(result.info.step);
    setLoading(false);
  }

  if (!observation) return <div className="loading">Loading environment…</div>;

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
              <span className="label">Step:</span>
              <span className="value">{stepCount}</span>
            </div>
            <div className="state-item">
              <span className="label">Tests Passed:</span>
              <span className="value success">{observation.testsPassed}</span>
            </div>
            <div className="state-item">
              <span className="label">Tests Failed:</span>
              <span className="value error">{observation.testsFailed}</span>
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
            <div className="state-item">
              <span className="label">Truncated:</span>
              <span className={`value ${truncated ? "error" : ""}`}>
                {truncated ? "Yes (Max Steps)" : "No"}
              </span>
            </div>
          </div>
          <div className="test-output-section">
            <h3>Test Output</h3>
            <pre className="test-output">
              {observation.lastOutput || "(no test output yet)"}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

