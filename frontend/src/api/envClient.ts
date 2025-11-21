// in prod, this should be in an .env file, but for now we leave it here
const BASE_URL = "http://localhost:4000";

export async function resetEnv() {
  const res = await fetch(`${BASE_URL}/reset`, { method: "POST" });
  return res.json();
}

export async function getState() {
  const res = await fetch(`${BASE_URL}/state`);
  return res.json();
}

export async function stepEnv(newCode: string) {
  const res = await fetch(`${BASE_URL}/step`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ newCode })
  });
  return res.json();
}

