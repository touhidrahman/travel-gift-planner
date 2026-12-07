<script setup>
import { computed, ref } from 'vue'
import PersonCard from './PersonCard.vue'
import ColumnPanel from './ColumnPanel.vue'
import SearchInput from './SearchInput.vue'
import { sortPeople, matchesName } from '../gifts.js'

const props = defineProps({
  people: { type: Array, required: true },
  assignedPersonIds: { type: Array, default: () => [] },
  showLuggages: { type: Boolean, default: false },
})
const emit = defineEmits(['add', 'edit', 'assign', 'remove', 'delete'])

const personSort = ref('name-asc')
const peopleFilter = ref('all')
const searchOpen = ref(false)
const personSearch = ref('')
const giftSearch = ref('')
const personQuery = computed(() => personSearch.value.trim().toLowerCase())
const giftQuery = computed(() => giftSearch.value.trim().toLowerCase())

const personFilters = [
  { value: 'all', label: 'All' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'unassigned', label: 'Unassigned' },
]

const sortedPeople = computed(() => sortPeople(props.people, personSort.value))
const visiblePeople = computed(() => {
  let list = sortedPeople.value
  if (peopleFilter.value === 'assigned') list = list.filter((p) => p.assignments.length > 0)
  if (peopleFilter.value === 'unassigned') list = list.filter((p) => p.assignments.length === 0)
  if (personQuery.value) list = list.filter((p) => matchesName(p.name, personSearch.value))
  if (giftQuery.value) {
    list = list.filter((p) => p.assignments.some((a) => matchesName(a.name, giftSearch.value)))
  }
  return list
})
const assignedCount = computed(() => props.people.filter((p) => p.assignments.length > 0).length)
const unassignedCount = computed(() => props.people.filter((p) => p.assignments.length === 0).length)

function toggleSearch() {
  searchOpen.value = !searchOpen.value
  if (!searchOpen.value) {
    personSearch.value = ''
    giftSearch.value = ''
  }
}
</script>

<template>
  <ColumnPanel
    title="People"
    :count="people.length"
    add-label="Add person"
    searchable
    :search-open="searchOpen"
    @add="emit('add')"
    @toggle-search="toggleSearch"
  >
    <template #toolbar>
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-rose-100 bg-rose-50/40 px-4 py-2">
        <div
          class="inline-flex gap-0.5 rounded-lg bg-rose-100 p-0.5 text-xs font-semibold"
          role="group"
          aria-label="Filter people by assignment"
        >
          <button
            v-for="option in personFilters"
            :key="option.value"
            type="button"
            class="rounded-md px-2.5 py-1 transition focus-visible:outline-2 focus-visible:outline-rose-500"
            :class="
              peopleFilter === option.value ? 'bg-white text-rose-700 shadow-sm' : 'text-rose-500 hover:text-rose-700'
            "
            :aria-pressed="peopleFilter === option.value"
            @click="peopleFilter = option.value"
          >
            {{ option.label }}
            <span
              v-if="option.value !== 'all'"
              class="ml-1 rounded-full bg-rose-200/80 px-1.5 py-0.5 text-[10px] font-bold text-rose-700"
            >
              {{ option.value === 'assigned' ? assignedCount : unassignedCount }}
            </span>
          </button>
        </div>
        <div class="flex items-center gap-2">
           <label for="person-sort" class="text-xs font-medium text-rose-500">Sort by</label>
          <select
            id="person-sort"
            v-model="personSort"
            class="w-40 cursor-pointer rounded-md border border-rose-200 bg-white px-2 py-1 text-xs font-medium text-rose-700 outline-none transition focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
          >
            <option value="name-asc">Name (A–Z)</option>
            <option value="name-desc">Name (Z–A)</option>
            <option value="count-desc">Assigned (high–low)</option>
            <option value="count-asc">Assigned (low–high)</option>
          </select>
        </div>
      </div>

      <div v-if="searchOpen" class="grid grid-cols-2 gap-2 border-b border-rose-100 bg-rose-50/40 px-4 py-2">
        <SearchInput v-model="personSearch" label="Search people" placeholder="Person name" autofocus />
        <SearchInput v-model="giftSearch" label="Search people by gift" placeholder="Gift name" />
      </div>
    </template>

    <div
      v-if="visiblePeople.length"
      class="grid gap-3"
      :class="showLuggages ? '' : 'sm:grid-cols-2'"
      @dblclick.self="emit('add')"
    >
      <PersonCard
        v-for="person in visiblePeople"
        :key="person.id"
        :person="person"
        :in-luggage="assignedPersonIds.includes(person.id)"
        @edit="emit('edit', person)"
        @assign="emit('assign', person.id, $event)"
        @remove="emit('remove', person.id, $event)"
        @delete="emit('delete', person.id)"
      />
    </div>
    <p v-else-if="people.length" class="pointer-events-none py-12 text-center text-sm text-rose-400">
      {{
        personQuery || giftQuery
          ? 'No people match your search.'
          : peopleFilter === 'assigned'
            ? 'No one has a gift assigned yet.'
            : 'Everyone already has a gift assigned.'
      }}
    </p>
    <p v-else class="pointer-events-none py-12 text-center text-sm text-rose-400">
      No people yet. Double-click here or use “Add person”.
    </p>
  </ColumnPanel>
</template>
