<script setup lang="ts">
import { computed, ref } from 'vue'
import { StrategyIndex } from '../algorithms/StrategyIndex'
import { STRATEGY_ROWS } from '../data/preflopRanges'
import type { Action } from '../domain/types'
import { dealSpot, gradeAttempt, recordAttempt, sessionAttempts, type Spot } from '../session/attempts'

const index = new StrategyIndex(STRATEGY_ROWS)
const spot = ref<Spot>(dealSpot())
const feedback = ref<AttemptFeedback | null>(null)

interface AttemptFeedback {
  chosen: Action
  recommended: Action
  correct: boolean
}

const answered = computed(() => feedback.value !== null)

function choose(action: Action) {
  if (feedback.value !== null) return
  const attempt = gradeAttempt(index, spot.value.situation.id, spot.value.hand, action)
  if (attempt === undefined) return
  recordAttempt(attempt)
  feedback.value = {
    chosen: attempt.chosen,
    recommended: attempt.recommended,
    correct: attempt.correct,
  }
}

function nextHand() {
  spot.value = dealSpot()
  feedback.value = null
}
</script>

<template>
  <div class="practice">
    <h2>Preflop practice</h2>
    <p class="spot-label">{{ spot.situation.label }}</p>
    <p class="hand-code">{{ spot.hand }}</p>
    <div class="actions" role="group" aria-label="Actions">
      <button
        v-for="action in spot.situation.actions"
        :key="action"
        type="button"
        :disabled="answered"
        @click="choose(action)"
      >
        {{ action }}
      </button>
    </div>
    <p
      v-if="feedback"
      class="feedback"
      :class="feedback.correct ? 'match' : 'miss'"
      aria-live="polite"
    >
      You chose {{ feedback.chosen }}. The chart says {{ feedback.recommended }}.
      {{ feedback.correct ? 'Match.' : 'Miss.' }}
    </p>
    <div class="practice-footer">
      <button type="button" class="next" @click="nextHand">Next hand</button>
      <p class="count">{{ sessionAttempts.length }} answered</p>
    </div>
  </div>
</template>

<style scoped>
.spot-label {
  margin: 8px 0 0;
  color: var(--muted);
}

.hand-code {
  margin: 8px 0 0;
  font-size: 3rem;
  font-weight: 650;
  letter-spacing: -0.04em;
  line-height: 1;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 20px;
}

.actions button,
.next {
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 8px 14px;
  background: transparent;
  color: var(--cream);
  font: inherit;
  cursor: pointer;
}

.actions button:disabled {
  cursor: default;
  opacity: 0.45;
}

.actions button:focus-visible,
.next:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}

.feedback {
  margin: 16px 0 0;
  font-weight: 650;
}

.feedback.match {
  color: #b7e4c7;
}

.feedback.miss {
  color: #f0a7a0;
}

.practice-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin-top: 20px;
}

.count {
  margin: 0;
  color: var(--muted);
}
</style>
