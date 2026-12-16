# PokerLab

6-max preflop trainer. Practice deals a hand from the decision tree and checks it against the sample chart. Performance tracking is not built yet. See [PLAN.md](PLAN.md).

## Setup

Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173`. Practice and the decision tree are usable. Ranges and performance are not built yet.

## Test

```bash
npm test
```

Vitest covers the hand classes, the sample chart, the hash table, hash lookup compared with linear search, practice grading, the decision tree, and quicksort ranking.

```bash
npm run build
```
