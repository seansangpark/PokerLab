<script setup lang="ts">
import { computed, ref } from 'vue'
import PracticeMode from './components/PracticeMode.vue'

type TabId = 'practice' | 'tree' | 'ranges' | 'performance'

interface Tab {
  id: TabId
  label: string
  heading?: string
  body?: string
}

const tabs: Tab[] = [
  { id: 'practice', label: 'Practice' },
  {
    id: 'tree',
    label: 'Decision tree',
    heading: 'Interactive decision tree',
    body: 'This tab will show the legal actions that follow an earlier preflop decision. The first deep branch is a button open, then the big blind’s fold, call, or 3-bet.',
  },
  {
    id: 'ranges',
    label: 'Ranges',
    heading: 'Preflop range explorer',
    body: 'This tab will show a 13×13 starting-hand matrix. Selecting a hand and a situation will display the action recommended by the sample strategy.',
  },
  {
    id: 'performance',
    label: 'Performance',
    heading: 'Performance analyzer',
    body: 'This tab will track accuracy by position, hand category, and situation, then rank the weakest areas so the next practice target is clear.',
  },
]

const activeId = ref<TabId>('practice')

const activeTab = computed(() => {
  const match = tabs.find((tab) => tab.id === activeId.value)
  return match ?? tabs[0]
})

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

    <section
      id="panel-main"
      role="tabpanel"
      :aria-labelledby="`tab-${activeId}`"
      class="panel"
    >
      <PracticeMode v-show="activeId === 'practice'" />
      <template v-if="activeTab.heading !== undefined && activeTab.body !== undefined">
        <h2>{{ activeTab.heading }}</h2>
        <p>{{ activeTab.body }}</p>
        <p class="status">Not built yet</p>
      </template>
    </section>
  </div>
</template>
