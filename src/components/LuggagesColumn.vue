<script setup>
import { computed, ref } from 'vue'
import LuggageCard from './LuggageCard.vue'
import ColumnPanel from './ColumnPanel.vue'
import SearchInput from './SearchInput.vue'
import { sortLuggages, luggagesWithGift, matchesName } from '../gifts.js'

const props = defineProps({
  luggages: { type: Array, required: true },
  people: { type: Array, required: true },
  unit: { type: String, default: 'kg' },
})
const emit = defineEmits(['add', 'assign', 'remove', 'delete'])

const luggageSort = ref('name-asc')
const searchOpen = ref(false)
const personSearch = ref('')
const search = ref('')
const personQuery = computed(() => personSearch.value.trim().toLowerCase())
const query = computed(() => search.value.trim().toLowerCase())

const sortedLuggages = computed(() => sortLuggages(props.luggages, luggageSort.value))
const visibleLuggages = computed(() => {
  let list = luggagesWithGift(sortedLuggages.value, props.people, search.value)
  if (!personQuery.value) return list
  return list.filter((luggage) =>
    luggage.personIds.some((personId) => {
      const person = props.people.find((p) => p.id === personId)
      return person && matchesName(person.name, personSearch.value)
    }),
  )
})

function toggleSearch() {
  searchOpen.value = !searchOpen.value
  if (!searchOpen.value) {
    personSearch.value = ''
    search.value = ''
  }
}
</script>

<template>
  <ColumnPanel
    title="Luggages"
    :count="luggages.length"
    add-label="Add luggage"
    searchable
    :search-open="searchOpen"
    @add="emit('add')"
    @toggle-search="toggleSearch"
  >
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

      <div v-if="searchOpen" class="grid grid-cols-2 gap-2 border-b border-rose-100 bg-rose-50/40 px-4 py-2">
        <SearchInput v-model="personSearch" label="Search luggages by person" placeholder="Person name" autofocus />
        <SearchInput v-model="search" label="Search luggages by gift" placeholder="Gift name" />
      </div>
    </template>

    <div v-if="visibleLuggages.length" class="grid gap-3" @dblclick.self="emit('add')">
      <LuggageCard
        v-for="luggage in visibleLuggages"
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
      {{ query || personQuery ? 'No luggages match your search.' : 'No luggages yet. Double-click here or use “Add luggage”.' }}
    </p>
  </ColumnPanel>
</template>
