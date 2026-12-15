# PokerLab

Texas Hold'em preflop trainer for 6-max cash games. The app shell, the 169 starting-hand classes, a sample preflop chart, and a separate-chaining hash table are in place. Practice, the decision tree, the range matrix, and performance tracking are not built yet. The plan is in [PLAN.md](PLAN.md).

## Requirements

- Node.js 20 or newer
- npm

## Setup

```bash
npm install
```

## Run

```bash
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173`. The page has four tabs: Practice, Decision tree, Ranges, and Performance. Each tab describes a feature that is not available yet.

## Test

```bash
npm test
```

Vitest checks the 169 starting-hand classes, the sample preflop chart, and the separate-chaining hash table. The decision tree and quicksort tests will be added with those pieces.

## Production build

```bash
npm run build
```
