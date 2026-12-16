# PokerLab

6-max preflop trainer. Practice deals a hand and checks it against the sample chart. The decision tree and performance tracking are not built yet. See [PLAN.md](PLAN.md).

## Setup

Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173`. Practice is playable. The other tabs are not built yet.

## Test

```bash
npm test
```

Vitest covers the hand classes, the sample chart, the hash table, hash lookup compared with linear search, and practice grading.

```bash
npm run build
```
