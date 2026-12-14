# PokerLab plan

## Problem and intended user

PokerLab is a local trainer for a student learning 6-max no-limit hold'em preflop at 100 big blinds. It deals opening and defense spots, shows how later decisions depend on earlier actions, and ranks the spots the student misses. The strategy is a fixed sample chart written for this project. It is not a solver, and the app does not need an account, a backend, or a paid poker service.

## Core features

1. Preflop practice. Generate a starting hand, position, and situation. The user chooses an action and immediately sees whether it matches the sample chart.
2. Interactive decision tree. Show the legal preflop actions that follow an earlier choice, and let the user open each branch.
3. Performance analyzer. Record answers and rank accuracy by position, hand category, and situation so the weakest area is easy to see.
4. Preflop range explorer. Show a 13×13 starting-hand matrix. Selecting a hand and a situation shows the chart's recommended action.

## Course concepts

- ADTs and vectors. A TypeScript array stores the 169 starting-hand classes, and another array stores quiz attempts.
- Algorithm analysis. The same strategy rows can be read with a hash table or a linear scan. Tests record probe counts and comparison counts. Input size `n` is the number of strategy rows: five opening spots times 169 hands, plus the big blind versus a button raise, plus the button facing that 3-bet.
- Recursion. A function walks the decision tree and collects every hero decision. A tree with `n` nodes takes O(n) time and O(height) stack space.
- Trees. A general tree stores legal preflop actions. The button-open tree continues through a big-blind fold, call, or 3-bet, and then a button fold, call, or 4-bet. Other opening positions are fold-or-raise only.
- Searching and hashing. A separate-chaining hash table, keyed by situation and hand (for example `open:BTN|AKs`), returns the chart action. Average lookup is O(1). The worst case, when one chain holds every key, is O(n).
- Sorting. Quicksort ranks accuracy buckets from lowest to highest. Average time is O(k log k) and the worst case is O(k²), where `k` is the number of buckets. Equal accuracies break ties by label. The ranking path does not call `Array.prototype.sort`.

The hash table, the recursive tree walk, and quicksort are the components implemented for this course. Vue only displays their results.

## Scope of the first version

Positions are UTG, HJ, CO, BTN, SB, and BB. HJ is the second seat. Hero decisions are:

- Unopened pot at UTG, HJ, CO, BTN, or SB: Fold or Raise. No limps.
- BB facing a BTN raise: Fold, Call, or 3-Bet.
- BTN facing that 3-bet: Fold, Call, or 4-Bet. A 4-bet ends the tree.

Opens from UTG, HJ, CO, and SB do not continue into a defend tree. Postflop play, multiway pots, limped pots, an SB complete, solver math, accounts, and a backend are out of scope.

Hand classes are the standard 169: 13 pairs, 78 suited, and 78 offsuit. Charts are written in range notation such as `22+` and `ATs+`, then expanded so every supported situation has one legal action per hand. Hands that are not listed fold.

## Success criteria

1. A generated preflop spot can be answered, and the result matches the sample chart.
2. Hash lookup and linear search return the same action for every strategy row, and a test records hash probes against linear comparisons.
3. Recursive traversal lists every hero decision in the action tree.
4. After a session, quicksort names the weakest position, hand category, or situation.
5. `npm test` covers a main practice workflow, a normal lookup, a boundary hand, an invalid key, and a regression check that tree scenario ids still match the strategy keys.

