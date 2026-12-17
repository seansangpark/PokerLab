# PokerLab

6-max preflop trainer. Practice deals a hand from the decision tree, the range matrix shows the sample chart, and the dashboard ranks weak spots. See [PLAN.md](PLAN.md).

## Setup

Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173`. Practice, the decision tree, the range matrix, and the performance dashboard are usable.

## Test

```bash
npm test
```

Vitest covers the hand classes, the sample chart, the hash table, hash lookup compared with linear search, practice grading, the decision tree, and quicksort ranking.

```bash
npm run build
```
