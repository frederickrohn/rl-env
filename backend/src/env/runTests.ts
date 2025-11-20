import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import { updateLastTestState } from "./state";

const execAsync = promisify(exec);

function parseVitestOutput(output: string): { testsPassed: number; testsFailed: number } {
  // Strip ANSI color codes and find the "Tests" summary line
  const cleanOutput = output.replace(/\u001b\[[0-9;]*m/g, '');
  const testsLineMatch = cleanOutput.match(/^.*Tests\s+.*$/m);
  
  if (!testsLineMatch) {
    throw new Error(`Failed to parse Vitest output - no 'Tests' line found.`);
  }
  
  const testsLine = testsLineMatch[0];
  
  // Try to match different Vitest output formats
  const mixed = testsLine.match(/Tests\s+(\d+)\s+failed\s+\|\s+(\d+)\s+passed/);
  if (mixed) {
    return { testsFailed: parseInt(mixed[1], 10), testsPassed: parseInt(mixed[2], 10) };
  }
  
  const failedOnly = testsLine.match(/Tests\s+(\d+)\s+failed/);
  if (failedOnly) {
    return { testsFailed: parseInt(failedOnly[1], 10), testsPassed: 0 };
  }
  
  const passedOnly = testsLine.match(/Tests\s+(\d+)\s+passed/);
  if (passedOnly) {
    return { testsFailed: 0, testsPassed: parseInt(passedOnly[1], 10) };
  }
  
  throw new Error(`Could not parse Tests line: ${testsLine}`);
}

export async function runTests(): Promise<{
  testsPassed: number;
  testsFailed: number;
  output: string;
}> {
  const projectRoot = path.join(__dirname, "..", "..");
  let output = "";
  
  try {
    const { stdout, stderr } = await execAsync(
      "npx vitest run --reporter=verbose",
      { cwd: projectRoot, env: { ...process.env, CI: "true" } }
    );
    output = stdout + stderr;
  } catch (error: any) {
    // Vitest returns non-zero exit code when tests fail
    output = (error.stdout || "") + (error.stderr || "");
  }
  
  const { testsPassed, testsFailed } = parseVitestOutput(output);
  
  updateLastTestState({ testsPassed, testsFailed, lastOutput: output });
  
  return { testsPassed, testsFailed, output };
}

