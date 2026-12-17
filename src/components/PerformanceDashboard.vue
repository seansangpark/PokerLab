<script setup lang="ts">
import { computed } from 'vue'
import { rankSession, weakestBucket, type AccuracyBucket } from '../session/Session'
import { sessionAttempts } from '../session/attempts'

const ranking = computed(() => rankSession(sessionAttempts))
const dealt = computed(() => sessionAttempts.length)
const correct = computed(() => sessionAttempts.filter((attempt) => attempt.correct).length)
const mistakes = computed(() => dealt.value - correct.value)
const accuracy = computed(() => (dealt.value === 0 ? 0 : correct.value / dealt.value))
const nextTarget = computed(() => weakestBucket(ranking.value))

const groups = computed(() => [
  { title: 'Position', buckets: ranking.value.byPosition },
  { title: 'Hand category', buckets: ranking.value.byCategory },
  { title: 'Situation', buckets: ranking.value.bySituation },
])

function percent(bucket: AccuracyBucket): string {
  return `${Math.round(bucket.accuracy * 100)}%`
}
</script>

<template>
  <div class="dashboard">
    <h2>Performance</h2>
    <p v-if="dealt === 0" class="empty">
      No hands yet. Answer a spot in Practice, then come back to see the weakest area.
    </p>
    <template v-else>
      <div class="stats">
        <p><strong>{{ dealt }}</strong><span>Hands</span></p>
        <p><strong>{{ Math.round(accuracy * 100) }}%</strong><span>Accuracy</span></p>
        <p><strong>{{ mistakes }}</strong><span>Mistakes</span></p>
      </div>
      <p v-if="nextTarget" class="next">Practice this next: {{ nextTarget.label }} ({{ percent(nextTarget) }}).</p>
      <section v-for="group in groups" :key="group.title" class="group">
        <h3>{{ group.title }}</h3>
        <div v-for="bucket in group.buckets" :key="bucket.label" class="row">
          <span class="label">{{ bucket.label }}</span>
          <span class="track" :aria-label="`${bucket.label} ${percent(bucket)}`">
            <span class="fill" :style="{ width: `${bucket.accuracy * 100}%` }"></span>
          </span>
          <span class="pct">{{ percent(bucket) }}</span>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.empty,
.next {
  margin: 12px 0 0;
  color: var(--muted);
}

.next {
  color: var(--gold);
  font-weight: 650;
}

.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 16px;
}

.stats p {
  margin: 0;
  min-width: 6rem;
}

.stats strong {
  display: block;
  font-size: 1.8rem;
  line-height: 1.1;
  letter-spacing: -0.03em;
}

.stats span {
  color: var(--muted);
  font-size: 0.85rem;
}

.group {
  margin-top: 20px;
}

h3 {
  margin: 0 0 8px;
  font-size: 1rem;
  font-weight: 650;
}

.row {
  display: grid;
  grid-template-columns: minmax(7rem, 12rem) 1fr 3rem;
  gap: 8px;
  align-items: center;
  margin-top: 6px;
}

.label,
.pct {
  font-size: 0.9rem;
}

.track {
  display: block;
  height: 0.7rem;
  border-radius: 999px;
  background: rgba(243, 238, 228, 0.12);
  overflow: hidden;
}

.fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--gold);
}
</style>
