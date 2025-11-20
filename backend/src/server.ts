import express from "express";
import cors from "cors";
import { resetEnv } from "./env/reset";
import { getEnvState } from "./env/state";
import { stepEnv } from "./env/step";

const app = express();
app.use(cors());
app.use(express.json());

app.post("/reset", async (_req, res) => {
  await resetEnv();
  const state = await getEnvState();
  res.json(state);
});

app.get("/state", async (_req, res) => {
  const state = await getEnvState();
  res.json(state);
});

app.post("/step", async (req, res) => {
  const { newCode } = req.body as { newCode: string };
  if (typeof newCode !== "string") {
    return res.status(400).json({ error: "newCode must be a string" });
  }
  const result = await stepEnv({ newCode });
  res.json(result);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});

