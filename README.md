# RL Coding Environment Simulator

A minimal RL-style coding environment simulator that provides an environment for testing code edits against unit tests. This project simulates a reinforcement learning environment where:

- The "environment" is a single JavaScript function with unit tests
- Agents can propose code edits
- The system returns rewards based on test results

## Project Structure

```
rl-env-prototype/
├── backend/           # Node.js + TypeScript + Express backend
│   ├── src/
│   │   ├── env/      # Environment logic (reset, step, state, runTests)
│   │   ├── exercises/ # Code exercises with tests
│   │   └── server.ts # Express API server
│   └── package.json
└── frontend/         # React + Vite + TypeScript frontend
    ├── src/
    │   ├── api/      # Backend API client
    │   ├── App.tsx   # Main application component
    │   └── main.tsx  # Entry point
    └── package.json
```

## Features

### Backend
- **POST /reset** – Reset the environment to original buggy code
- **POST /step** – Apply a proposed edit, run tests, return reward + state
- **GET /state** – Return current code + last test results

### Frontend
- Code editor for viewing and editing the current code
- Real-time test results display
- Reward tracking
- Environment state visualization

## Tech Stack

- **Backend**: Node.js, TypeScript, Express, Vitest
- **Frontend**: React, Vite, TypeScript
- **Testing**: Vitest

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Run the backend server:
```bash
npm run dev
```

The backend will start on `http://localhost:4000`

### Frontend Setup

1. Navigate to the frontend directory (in a new terminal):
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run the frontend development server:
```bash
npm run dev
```

The frontend will start on `http://localhost:5173` (or another port if 5173 is in use)

## Usage

1. Start both backend and frontend servers (see setup instructions above)
2. Open your browser to the frontend URL (typically `http://localhost:5173`)
3. The environment will automatically reset on load
4. Edit the code in the code editor
5. Click "Apply Edit (Step)" to run tests and get feedback
6. Click "Reset Environment" to restore the original buggy code

## The Exercise

The default exercise is a simple `sum` function that is intentionally buggy:

**Buggy Implementation:**
```typescript
export function sum(arr: number[]): number {
  // intentionally wrong - uses subtraction instead of addition
  return arr.reduce((a, b) => a - b, 0);
}
```

**Tests:**
- `sum([1, 2, 3])` should return `6`
- `sum([])` should return `0`

**Correct Implementation:**
```typescript
export function sum(arr: number[]): number {
  return arr.reduce((a, b) => a + b, 0);
}
```

## How It Works

1. **Reset**: Copies the original buggy code to the active exercise file
2. **Step**: 
   - Accepts new code from the agent/user
   - Writes it to the exercise file
   - Runs Vitest tests
   - Parses test results
   - Calculates reward (# of tests passed)
   - Returns state with test results
3. **Reward**: Simple reward function = number of tests passed
4. **Done**: Environment is "done" when all tests pass (testsFailed === 0)

## Development

### Backend Commands
- `npm run dev` - Start development server with auto-reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Run built JavaScript
- `npm test` - Run Vitest tests

### Frontend Commands
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Future Enhancements

- Add more exercises with varying difficulty
- Integrate LLM-based "agent" that can propose fixes
- Track episode history and visualize learning progress
- Support multiple programming languages
- Add more sophisticated reward functions
- Implement partial credit for partially correct solutions

## License

MIT

