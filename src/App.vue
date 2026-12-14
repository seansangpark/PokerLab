<script setup lang="ts">
import { computed, ref } from 'vue'

type TabId = 'practice' | 'tree' | 'ranges' | 'performance'

interface Tab {
  id: TabId
  label: string
  heading: string
  body: string
}

const tabs: Tab[] = [
  {
    id: 'practice',
    label: 'Practice',
    heading: 'Preflop practice',
    body: 'This tab will deal a random starting hand, position, and preflop situation. Choosing Fold, Call, Raise, 3-Bet, or 4-Bet will show whether that action matches the sample chart.',
  },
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
        :aria-controls="`panel-${tab.id}`"
        :tabindex="activeId === tab.id ? 0 : -1"
        @click="selectTab(tab.id)"
      >
        {{ tab.label }}
      </button>
    </nav>

    <section
      :id="`panel-${activeTab.id}`"
      role="tabpanel"
      :aria-labelledby="`tab-${activeTab.id}`"
      class="panel"
    >
      <h2>{{ activeTab.heading }}</h2>
      <p>{{ activeTab.body }}</p>
      <p class="status">Not built yet</p>
    </section>
  </div>
</template>
