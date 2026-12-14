# PokerLab

Texas Hold'em preflop trainer for 6-max cash games. This repository currently contains the project plan and an application shell. Practice, the decision tree, the range matrix, and performance tracking are not built yet. The plan is in [PLAN.md](PLAN.md).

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

Vitest is installed and passes with no test files. Tests for the hand vector, strategy lookup, decision tree, and quicksort will be added with those pieces.

## Production build

```bash
npm run build
```
