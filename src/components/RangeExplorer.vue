<script setup lang="ts">
import { computed, ref } from 'vue'
import { StrategyIndex } from '../algorithms/StrategyIndex'
import { STRATEGY_ROWS } from '../data/preflopRanges'
import { HAND_MATRIX, RANKS } from '../domain/hands'
import { SITUATIONS, type Action, type SituationId } from '../domain/types'

const index = new StrategyIndex(STRATEGY_ROWS)
const situationId = ref<SituationId>('open:BTN')
const hand = ref('AKs')

const situation = computed(() => SITUATIONS.find((item) => item.id === situationId.value))

const selectedAction = computed(() => index.hashLookup(situationId.value, hand.value).action)

function chartAction(code: string): Action | undefined {
  return index.hashLookup(situationId.value, code).action
}

function actionClass(action: Action | undefined): string {
  if (action === '3-Bet') return 'action-3bet'
  if (action === '4-Bet') return 'action-4bet'
  if (action === undefined) return 'action-missing'
  return `action-${action.toLowerCase()}`
}
</script>

<template>
  <div class="ranges">
    <h2>Range explorer</h2>
    <p class="note">Sample chart for the selected situation. Click a hand.</p>

    <div class="situations" role="group" aria-label="Situations">
      <button
        v-for="item in SITUATIONS"
        :key="item.id"
        type="button"
        :aria-pressed="situationId === item.id"
        @click="situationId = item.id"
      >
        {{ item.label }}
      </button>
    </div>

    <div class="matrix-scroll">
    <div class="matrix" role="grid" aria-label="Starting-hand matrix">
      <span class="corner"></span>
      <span v-for="rank in RANKS" :key="`col-${rank}`" class="axis">{{ rank }}</span>
      <template v-for="(row, rowIndex) in HAND_MATRIX" :key="RANKS[rowIndex]">
        <span class="axis">{{ RANKS[rowIndex] }}</span>
        <button
          v-for="cell in row"
          :key="cell.code"
          type="button"
          class="cell"
          :class="actionClass(chartAction(cell.code))"
          :aria-pressed="hand === cell.code"
          @click="hand = cell.code"
        >
          {{ cell.code }}
        </button>
      </template>
    </div>
    </div>

    <p class="readout">
      <strong>{{ hand }}</strong>
      <span v-if="situation"> in {{ situation.label }}: </span>
      <span v-if="selectedAction" :class="actionClass(selectedAction)">{{ selectedAction }}</span>
      <span v-else>No chart action</span>
    </p>

    <ul class="legend">
      <li class="action-fold">Fold</li>
      <li class="action-call">Call</li>
      <li class="action-raise">Raise</li>
      <li class="action-3bet">3-Bet</li>
      <li class="action-4bet">4-Bet</li>
    </ul>
  </div>
</template>

<style scoped>
.note,
.readout {
  margin: 8px 0 0;
  color: var(--muted);
}

.readout strong,
.legend {
  color: var(--cream);
}

.situations,
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}

.situations button,
.cell {
  border: 1px solid var(--line);
  background: transparent;
  color: var(--cream);
  font: inherit;
  cursor: pointer;
}

.situations button {
  border-radius: 999px;
  padding: 8px 14px;
}

.situations button[aria-pressed='true'] {
  border-color: var(--gold);
  background: var(--gold);
  color: var(--gold-ink);
}

.matrix-scroll {
  margin-top: 16px;
  overflow-x: auto;
}

.matrix {
  display: grid;
  grid-template-columns: 1.4rem repeat(13, 2.55rem);
  grid-auto-rows: 2.55rem;
  gap: 3px;
  width: max-content;
}

.axis,
.corner {
  display: grid;
  place-items: center;
  color: var(--muted);
  font-size: 0.75rem;
}

.cell {
  border-radius: 4px;
  padding: 0;
  font-size: 0.62rem;
  line-height: 1;
}

.cell[aria-pressed='true'] {
  outline: 2px solid var(--cream);
  outline-offset: 1px;
}

button:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}

.action-fold {
  background: #3d4a45;
}

.action-call {
  background: #1f6f78;
}

.action-raise {
  background: #8a6a22;
}

.action-3bet {
  background: #8a4b22;
}

.action-4bet {
  background: #7a3038;
}

.legend li {
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 0.85rem;
}

.readout .action-fold,
.readout .action-call,
.readout .action-raise,
.readout .action-3bet,
.readout .action-4bet {
  background: transparent;
  font-weight: 650;
}
</style>
