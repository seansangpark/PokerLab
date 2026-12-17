<script setup lang="ts">
import { ref } from 'vue'
import DecisionTree from './components/DecisionTree.vue'
import PerformanceDashboard from './components/PerformanceDashboard.vue'
import PracticeMode from './components/PracticeMode.vue'
import RangeExplorer from './components/RangeExplorer.vue'

type TabId = 'practice' | 'tree' | 'ranges' | 'performance'

const tabs: { id: TabId; label: string }[] = [
  { id: 'practice', label: 'Practice' },
  { id: 'tree', label: 'Decision tree' },
  { id: 'ranges', label: 'Ranges' },
  { id: 'performance', label: 'Performance' },
]

const activeId = ref<TabId>('practice')

function selectTab(id: TabId) {
  activeId.value = id
}
</script>

<template>
  <div class="shell">
    <header>
      <p class="eyebrow">6-max · 100 BB · sample strategy</p>
      <h1>PokerLab</h1>
      <p class="lede">
        A preflop trainer for opening ranges, big-blind defense, and the decisions that follow.
      </p>
    </header>

    <nav class="tabs" role="tablist" aria-label="PokerLab sections">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        :id="`tab-${tab.id}`"
        :aria-selected="activeId === tab.id"
        aria-controls="panel-main"
        :tabindex="activeId === tab.id ? 0 : -1"
        @click="selectTab(tab.id)"
      >
        {{ tab.label }}
      </button>
    </nav>

    <section id="panel-main" role="tabpanel" :aria-labelledby="`tab-${activeId}`" class="panel">
      <PracticeMode v-show="activeId === 'practice'" />
      <DecisionTree v-show="activeId === 'tree'" />
      <RangeExplorer v-show="activeId === 'ranges'" />
      <PerformanceDashboard v-show="activeId === 'performance'" />
    </section>
  </div>
</template>
