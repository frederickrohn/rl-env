# Quick Start Guide

Get up and running in under 5 minutes!

## Prerequisites

- Node.js (v18 or higher recommended)
- npm (comes with Node.js)

## Installation & Running

### Option 1: Manual Setup (Recommended for First Time)

#### Terminal 1 - Backend
```bash
cd backend
npm install
npm run dev
```

Wait for: `Backend listening on http://localhost:4000`

#### Terminal 2 - Frontend
```bash
cd frontend
npm install
npm run dev
```

Wait for: `Local: http://localhost:5173/` (or similar)

### Option 2: Quick Install Script

From the project root, run:

```bash
# Install all dependencies
cd backend && npm install && cd ../frontend && npm install && cd ..
```

Then run the servers in separate terminals:

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2  
cd frontend && npm run dev
```

## Using the Application

1. Open your browser to `http://localhost:5173` (or the URL shown in Terminal 2)
2. You'll see:
   - **Left side**: Code editor with buggy `sum` function
   - **Right side**: Test results and environment state
3. Try fixing the bug:
   - Change `a - b` to `a + b` in the reduce function
   - Click "Apply Edit (Step)"
   - Watch the tests pass! ✅
4. Click "Reset Environment" to start over

## Troubleshooting

### Port Already in Use

**Backend (4000):**
```bash
# Kill process on port 4000 (macOS/Linux)
lsof -ti:4000 | xargs kill -9
```

**Frontend (5173):**
Vite will automatically try the next available port (5174, 5175, etc.)

### Cannot Find Module Errors

Make sure you've run `npm install` in both `backend/` and `frontend/` directories.

### Tests Not Running

Make sure the backend is running and accessible at `http://localhost:4000`

Check backend terminal for any error messages.

## What's Happening Behind the Scenes?

1. **Reset**: Copies `buggy.original.ts` → `buggy.ts`
2. **Edit**: You modify the code in the browser
3. **Step**: 
   - Frontend sends code to backend
   - Backend writes to `buggy.ts`
   - Backend runs `vitest` tests
   - Backend parses results
   - Frontend displays: passed/failed tests, reward, done status

## Next Steps

- Try to fix the bug and get all tests passing
- Check out the README.md for more details on the architecture
- Experiment with modifying the tests in `backend/src/exercises/buggy.test.ts`
- Add more test cases to make the exercise harder

Enjoy coding! 🚀

