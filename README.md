# PokerLab

6-max, 100 BB preflop trainer for a student learning opening ranges and the decisions that follow. Practice grades a dealt hand against a fixed PokerLab sample chart. The decision tree shows the legal actions after an earlier choice. The range matrix colors that chart, and the dashboard ranks the spots that were missed. The chart is a teaching sample, not a solver. See [PLAN.md](PLAN.md).

## Setup

Node.js 20 or newer and npm. No account or API key.

```bash
npm install
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173`.

```bash
npm test
npm run build
```

## Sample run

Open **Practice**. The dealt spot names a situation and a hand, and the buttons are only the legal actions. Choose one. The line under the hand is the action you chose, the chart action, and Match or Miss. The answered count goes up by one.

A recorded example of that same path: situation `open:BTN`, hand `AKs`, choice Raise. The chart says Raise, so the attempt is stored as correct. **Ranges** shows the same recommendation: AKs in BTN, unopened pot is Raise, and 72o is Fold. **Performance** stays empty until an answer is recorded, then it shows hands, accuracy, mistakes, and the weakest bucket.

## Complexity

`n` is the number of strategy rows. There are 7 situations and 169 hands, so `n` is 1,183. `k` is the number of accuracy buckets in one ranking group.

| Operation | Where | Time | Space |
| --- | --- | --- | --- |
| Hash get | `src/algorithms/HashTable.ts`, used by `StrategyIndex.hashLookup` | Average O(1). Worst case O(n) when one chain holds every key. | O(n) for the chains, plus the bucket array. |
| Linear scan | `StrategyIndex.linearLookup` | O(n). A miss compares all 1,183 keys. | O(1) extra beyond the row array. |
| Tree walk | `collectNodes` in `src/algorithms/DecisionTree.ts` | O(n) for a tree of n nodes. The preflop tree has 23 nodes. | O(height) stack space. |
| Quicksort | `src/algorithms/QuickSort.ts`, called by `rankSession` | Average O(k log k). Worst case O(k²). Lowest accuracy first. Equal accuracy breaks the tie by label. | O(log k) average stack. The sort is in place. |

Practice, the matrix, and grading use the hash table. The linear scan is the alternative for the same rows. On this chart, `open:BTN|AKs` is Raise after 1 hash probe and after 509 linear comparisons. A miss on `open:BTN|AKz` examines 0 chain nodes and 1,183 row comparisons, and returns no action. Those counts are a comparison of the two designs. They are not a claimed speedup. The ranking path does not call `Array.prototype.sort`.

## Tests

`npm test` runs the suite. Repeat one case with the command in the table. Each case below passed on the current code.

| Case | Input | Expected | Actual | Result | Repeat |
| --- | --- | --- | --- | --- | --- |
| Main workflow | `gradeAttempt` for `open:BTN`, `AKs`, Raise, then `recordAttempt` | `{ recommended: 'Raise', correct: true }` and one stored attempt | Raise, correct, session length 1 | Pass | `npx vitest run tests/attempts.test.ts -t "button open"` |
| Normal lookup | Hash and linear get of `open:BTN\|AKs` | Both return Raise, and the hash examines fewer nodes than the scan | Raise, 1 probe, 509 comparisons | Pass | `npx vitest run tests/strategyIndex.test.ts -t "probes"` |
| Boundary | UTG `72o`, and `rankSession([])` | Fold from the chart. Empty rankings for position, category, and situation | Fold. `{ byPosition: [], byCategory: [], bySituation: [] }` | Pass | `npx vitest run tests/ranges.test.ts -t "72o"` and `npx vitest run tests/session.test.ts -t "empty"` |
| Invalid key | `open:BTN\|AKz` and situation `open:BB` with `AKs` | No action. A miss is not stored as Fold | Both lookups return no action. `AKz` is also rejected by `gradeAttempt` | Pass | `npx vitest run tests/strategyIndex.test.ts -t "unknown situation"` |
| Regression | `collectScenarios(PREFLOP_ROOTS)` after practice deals from the tree | The seven strategy ids, in tree order | `open:UTG`, `open:HJ`, `open:CO`, `open:BTN`, `bb-vs-btn`, `btn-vs-3bet`, `open:SB` | Pass | `npx vitest run tests/decisionTree.test.ts -t "same situations"` |

## A problem found

The first 13×13 matrix skipped a rank index that was missing. A skipped index can drop a row while the rest of the grid still builds. `rankAt` in `src/domain/hands.ts` now throws when the index is outside `RANKS`. `tests/hands.test.ts` checks the 169 unique classes and the matrix corners.

## Limitations

- The chart is a simplified sample. It is not a game-theory solution.
- Unopened pots are Fold or Raise. There are no limps and no small-blind complete.
- Only a button open continues: the big blind can fold, call, or 3-bet, and the button can then fold, call, or 4-bet. Other opens end at the raise.
- Postflop play, multiway pots, accounts, and a backend are out of scope.
- The attempt log lives in memory and clears on refresh.

## Walkthrough

Record this yourself, about 3–5 minutes.

1. From `PokerLab/`, run `npm install` if needed, then `npm run dev`, and open the printed URL.
2. On **Practice**, read the situation and hand, choose an action, and show the Match or Miss line and the answered count.
3. On **Decision tree**, raise from UTG and show that the hand ends. Then raise from the button, open the big blind, choose 3-Bet, and show Fold, Call, and 4-Bet.
4. On **Ranges**, show AKs as Raise on the button, 72o as Fold, then switch to BB facing a BTN raise and show AKs as 3-Bet.
5. On **Performance**, show the empty state, go back to the answered practice hand, and show the counts, the bars, and the “Practice this next” line.
6. In a terminal, run `npm test` and show the suite passing.

## Credits

Sean Park, CIS 277. The app uses Vue 3, Vite, TypeScript, and Vitest. The hash table, the decision tree, quicksort, and the sample charts are written for this project.
