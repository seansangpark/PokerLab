<script setup lang="ts">
import { computed, ref } from 'vue'
import { PREFLOP_ROOTS, type DecisionNode } from '../algorithms/DecisionTree'

const trail = ref<DecisionNode[]>([PREFLOP_ROOTS[0] ?? unreachable()])
const current = computed(() => trail.value[trail.value.length - 1] ?? trail.value[0])

function unreachable(): DecisionNode {
  throw new Error('preflop tree has no roots')
}

function rootName(node: DecisionNode): string {
  if (node.situationId?.startsWith('open:')) return node.situationId.slice('open:'.length)
  return node.label
}

function startAt(root: DecisionNode) {
  trail.value = [root]
}

function openChild(child: DecisionNode) {
  trail.value = [...trail.value, child]
}

function goTo(index: number) {
  trail.value = trail.value.slice(0, index + 1)
}
</script>

<template>
  <div class="tree">
    <h2>Decision tree</h2>
    <p class="note">Legal actions only. The sample chart is separate.</p>

    <div class="roots" role="group" aria-label="Opening positions">
      <button
        v-for="root in PREFLOP_ROOTS"
        :key="root.id"
        type="button"
        :aria-pressed="trail[0]?.id === root.id"
        @click="startAt(root)"
      >
        {{ rootName(root) }}
      </button>
    </div>

    <nav class="crumbs" aria-label="Current branch">
      <button
        v-for="(node, index) in trail"
        :key="`${node.id}-${index}`"
        type="button"
        :aria-current="index === trail.length - 1 ? 'step' : undefined"
        @click="goTo(index)"
      >
        {{ node.label }}
      </button>
    </nav>

    <div v-if="current" class="node">
      <h3>{{ current.label }}</h3>
      <p v-if="current.situationId" class="note">You act here.</p>
      <div v-if="current.children.length > 0" class="actions" role="group" aria-label="Legal actions">
        <button
          v-for="child in current.children"
          :key="child.id"
          type="button"
          @click="openChild(child)"
        >
          {{ child.label }}
        </button>
      </div>
      <p v-else class="note">This action ends the hand.</p>
    </div>
  </div>
</template>

<style scoped>
.note {
  margin: 8px 0 0;
  color: var(--muted);
}

.roots,
.actions,
.crumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

.roots button,
.actions button,
.crumbs button {
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 8px 14px;
  background: transparent;
  color: var(--cream);
  font: inherit;
  cursor: pointer;
}

.roots button[aria-pressed='true'],
.crumbs button[aria-current='step'] {
  border-color: var(--gold);
  background: var(--gold);
  color: var(--gold-ink);
}

button:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}

.node h3 {
  margin: 20px 0 0;
  font-size: 1.35rem;
  font-weight: 650;
  letter-spacing: -0.02em;
}
</style>
