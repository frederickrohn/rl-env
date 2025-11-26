import fs from "fs";
import path from "path";

interface Task {
  id: string;
  server_id: string;
  server_url: string;
  task_id: string;
  prompt: string;
  difficulty?: string;
  hints?: string[];
}

interface ExerciseManifest {
  exercises: Array<{
    taskId: string;
    name: string;
    description: string;
    prompt: string;
    difficulty: string;
    hints?: string[];
  }>;
}

/**
 * Generate training dataset from exercise manifest
 */
function generateDataset(
  outputPath: string,
  numEpisodes: number = 10,
  serverUrl: string = "http://localhost:8080/mcp"
): void {
  // Load manifest
  const manifestPath = path.join(__dirname, "..", "src", "exercises", "manifest.json");
  const manifestContent = fs.readFileSync(manifestPath, "utf8");
  const manifest: ExerciseManifest = JSON.parse(manifestContent);
  
  const tasks: Task[] = [];
  
  // Generate tasks for each exercise
  for (const exercise of manifest.exercises) {
    // Create multiple episodes for the same exercise
    for (let i = 0; i < numEpisodes; i++) {
      tasks.push({
        id: `${exercise.taskId}_${i.toString().padStart(4, "0")}`,
        server_id: "VitestServer",
        server_url: serverUrl,
        task_id: exercise.taskId,
        prompt: exercise.prompt,
        difficulty: exercise.difficulty,
        hints: exercise.hints
      });
    }
  }
  
  // Write JSONL file
  const outputDir = path.dirname(outputPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  const content = tasks.map(t => JSON.stringify(t)).join("\n");
  fs.writeFileSync(outputPath, content);
  
  console.log(`Generated ${tasks.length} tasks to ${outputPath}`);
  console.log(`  - ${manifest.exercises.length} exercise(s)`);
  console.log(`  - ${numEpisodes} episodes per exercise`);
}

// Main execution
const outputPath = process.argv[2] || path.join(__dirname, "..", "..", "datasets", "vitest_coding_train.jsonl");
const numEpisodes = parseInt(process.argv[3] || "10", 10);
const serverUrl = process.env.MCP_SERVER_URL || "http://localhost:8080/mcp";

generateDataset(outputPath, numEpisodes, serverUrl);

