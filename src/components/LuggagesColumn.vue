<script setup>
import { computed, ref } from 'vue'
import LuggageCard from './LuggageCard.vue'
import ColumnPanel from './ColumnPanel.vue'
import { sortLuggages } from '../gifts.js'

const props = defineProps({
  luggages: { type: Array, required: true },
  people: { type: Array, required: true },
  unit: { type: String, default: 'kg' },
})
const emit = defineEmits(['add', 'assign', 'remove', 'delete'])

const luggageSort = ref('name-asc')
const sortedLuggages = computed(() => sortLuggages(props.luggages, luggageSort.value))
</script>

<template>
  <ColumnPanel title="Luggages" :count="luggages.length" add-label="Add luggage" @add="emit('add')">
    <template #toolbar>
      <div class="flex items-center justify-end gap-2 border-b border-rose-100 bg-rose-50/40 px-4 py-2">
        <label for="luggage-sort" class="text-xs font-medium text-rose-500">Sort by</label>
        <select
          id="luggage-sort"
          v-model="luggageSort"
          class="w-40 cursor-pointer rounded-md border border-rose-200 bg-white px-2 py-1 text-xs font-medium text-rose-700 outline-none transition focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
        >
          <option value="name-asc">Name (A–Z)</option>
          <option value="name-desc">Name (Z–A)</option>
          <option value="capacity-desc">Capacity (high–low)</option>
          <option value="capacity-asc">Capacity (low–high)</option>
        </select>
      </div>
    </template>

    <div v-if="luggages.length" class="grid gap-3" @dblclick.self="emit('add')">
      <LuggageCard
        v-for="luggage in sortedLuggages"
        :key="luggage.id"
        :luggage="luggage"
        :people="people"
        :unit="unit"
        @assign="emit('assign', luggage.id, $event)"
        @remove="emit('remove', luggage.id, $event)"
        @delete="emit('delete', luggage.id)"
      />
    </div>
    <p v-else class="pointer-events-none py-12 text-center text-sm text-rose-400">
      No luggages yet. Double-click here or use “Add luggage”.
    </p>
  </ColumnPanel>
</template>
