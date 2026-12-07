<script setup>
import { computed, ref, watch } from 'vue'
import GiftCard from './components/GiftCard.vue'
import PersonCard from './components/PersonCard.vue'
import LuggageCard from './components/LuggageCard.vue'
import EditDialog from './components/EditDialog.vue'
import DataDialog from './components/DataDialog.vue'
import {
  assignGift,
  assignPersonToLuggage,
  parseGiftCenter,
  sortGifts,
  sortPeople,
  uid,
  unassignGift,
  unassignPersonFromLuggage,
} from './gifts.js'

const STORAGE_KEY = 'gift-center-v1'

function seedState() {
  return {
    gifts: [
      { id: uid(), name: 'Chocolate Box', quantity: 3, weight: 0.4, note: 'Belgian dark chocolate' },
      { id: uid(), name: 'Rose Bouquet', quantity: 2, weight: 1, note: 'Deep pink roses' },
      { id: uid(), name: 'Scented Candle', quantity: 1, weight: 0.25, note: 'Vanilla' },
      { id: uid(), name: 'Wine Bottle', quantity: 2, weight: 0.75, note: '' },
    ],
    people: [
      { id: uid(), name: 'Alice', assignments: [] },
      { id: uid(), name: 'Bob', assignments: [] },
      { id: uid(), name: 'Charlie', assignments: [] },
    ],
    luggages: [],
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const result = parseGiftCenter(raw)
      if (result.data) return result.data
    }
  } catch {
    // Unreadable storage falls back to fresh seed data.
  }
  return seedState()
}

const initial = loadState()
const gifts = ref(initial.gifts)
const people = ref(initial.people)
const luggages = ref(initial.luggages)
const showLuggages = ref(false)
const editing = ref(null)
const dataDialog = ref(null)
const giftSort = ref('name-asc')
const personSort = ref('name-asc')
const peopleFilter = ref('all')

const personFilters = [
  { value: 'all', label: 'All' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'unassigned', label: 'Unassigned' },
]

const exportPayload = computed(() =>
  JSON.stringify({ gifts: gifts.value, people: people.value, luggages: luggages.value }, null, 2),
)
const sortedGifts = computed(() => sortGifts(gifts.value, giftSort.value))
const sortedPeople = computed(() => sortPeople(people.value, personSort.value))
const visiblePeople = computed(() => {
  if (peopleFilter.value === 'assigned') return sortedPeople.value.filter((p) => p.assignments.length > 0)
  if (peopleFilter.value === 'unassigned') return sortedPeople.value.filter((p) => p.assignments.length === 0)
  return sortedPeople.value
})

watch(
  [gifts, people, luggages],
  () => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ gifts: gifts.value, people: people.value, luggages: luggages.value }),
      )
    } catch {
      // Storage can be unavailable (private mode / quota); the app still works in memory.
    }
  },
  { deep: true },
)

function addGift() {
  editing.value = { kind: 'gift', id: null, name: '', quantity: 1, weight: 0, note: '' }
}

function editGift(gift) {
  editing.value = { kind: 'gift', ...gift }
}

function addPerson() {
  editing.value = { kind: 'person', id: null, name: '' }
}

function editPerson(person) {
  editing.value = { kind: 'person', id: person.id, name: person.name }
}

function addLuggage() {
  editing.value = { kind: 'luggage', id: null, name: '', capacity: '' }
}

function save(form) {
  if (form.kind === 'gift') {
    const existing = gifts.value.find((g) => g.id === form.id)
    const values = { name: form.name, quantity: form.quantity, weight: form.weight, note: form.note }
    if (existing) Object.assign(existing, values)
    else gifts.value.push({ id: uid(), ...values })
  } else if (form.kind === 'luggage') {
    const existing = luggages.value.find((l) => l.id === form.id)
    if (existing) Object.assign(existing, { name: form.name, capacity: form.capacity })
    else luggages.value.push({ id: uid(), name: form.name, capacity: form.capacity, personIds: [] })
  } else {
    const existing = people.value.find((p) => p.id === form.id)
    if (existing) existing.name = form.name
    else people.value.push({ id: uid(), name: form.name, assignments: [] })
  }
  editing.value = null
}

function dropGiftOnPerson(personId, giftId) {
  assignGift({ gifts: gifts.value, people: people.value }, personId, giftId)
}

function removeGiftFromPerson(personId, assignmentId) {
  unassignGift({ gifts: gifts.value, people: people.value }, personId, assignmentId)
}

function dropPersonOnLuggage(luggageId, personId) {
  assignPersonToLuggage({ luggages: luggages.value, people: people.value }, luggageId, personId)
}

function removePersonFromLuggage(luggageId, personId) {
  unassignPersonFromLuggage(luggages.value, luggageId, personId)
}

function resetData() {
  if (!confirm('Reset all gifts, people, and luggages? This cannot be undone.')) return
  gifts.value = []
  people.value = []
  luggages.value = []
}

function openExport() {
  dataDialog.value = { mode: 'export', payload: exportPayload.value, error: '' }
}

function openImport() {
  dataDialog.value = { mode: 'import', payload: '', error: '' }
}

function importData(raw) {
  const result = parseGiftCenter(raw)
  if (result.error) {
    dataDialog.value.error = result.error
    return
  }
  gifts.value = result.data.gifts
  people.value = result.data.people
  luggages.value = result.data.luggages
  dataDialog.value = null
}
</script>

<template>
  <div class="min-h-screen bg-rose-50 text-rose-950">
    <header class="bg-gradient-to-br from-rose-600 via-rose-700 to-pink-800 text-white shadow-sm">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-7 sm:px-6">
        <div class="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25">
          <svg viewBox="0 0 24 24" fill="currentColor" class="size-6" aria-hidden="true">
            <path
              d="M9.375 3a1.875 1.875 0 0 0 0 3.75h1.875v1.5H5.25A1.75 1.75 0 0 0 3.5 10v2.25h6.94a2.25 2.25 0 0 1 4.12 0h6.94V10a1.75 1.75 0 0 0-1.75-1.75h-6V6.75h1.875a1.875 1.875 0 1 0 0-3.75 3.75 3.75 0 0 0-3 1.5 3.75 3.75 0 0 0-3-1.5Z"
            />
            <path
              d="M3.5 13.75v4.5c0 .966.784 1.75 1.75 1.75h5.5v-6.25h-7.25ZM12.75 20h5.5a1.75 1.75 0 0 0 1.75-1.75v-4.5h-7.25V20Z"
            />
          </svg>
        </div>
        <div class="min-w-0 flex-1">
          <h1 class="text-2xl font-extrabold tracking-tight sm:text-3xl">Gift Center</h1>
          <p class="text-sm text-rose-100">Drag gifts onto people. Double-click any card to edit it.</p>
        </div>
        <div class="ml-auto flex items-center gap-2">
          <button
            type="button"
            class="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-inset ring-white/30 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
            @click="resetData"
          >
            Reset
          </button>
          <button
            type="button"
            class="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-inset ring-white/30 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
            @click="openImport"
          >
            Import
          </button>
          <button
            type="button"
            class="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-inset ring-white/30 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
            @click="openExport"
          >
            Export
          </button>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div class="mb-4 flex justify-end">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 shadow-sm transition hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
          @click="showLuggages = !showLuggages"
        >
          {{ showLuggages ? 'Hide Luggage Column' : 'Show Luggage Column' }}
        </button>
      </div>
      <div class="grid items-start gap-6" :class="showLuggages ? 'lg:grid-cols-3' : 'lg:grid-cols-2'">
        <section class="overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-sm">
          <div class="flex items-center justify-between gap-3 border-b border-rose-100 px-4 py-3">
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-bold uppercase tracking-wider text-rose-700">Gifts</h2>
              <span class="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                {{ gifts.length }}
              </span>
            </div>
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
              @click="addGift"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" class="size-3.5" aria-hidden="true">
                <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
              </svg>
              Add gift
            </button>
          </div>

          <div class="flex items-center justify-between gap-2 border-b border-rose-100 bg-rose-50/40 px-4 py-2">
            <label for="gift-sort" class="text-xs font-medium text-rose-500">Sort by</label>
            <select
              id="gift-sort"
              v-model="giftSort"
              class="cursor-pointer rounded-md border border-rose-200 bg-white px-2 py-1 text-xs font-medium text-rose-700 outline-none transition focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
            >
              <option value="name-asc">Name (A–Z)</option>
              <option value="name-desc">Name (Z–A)</option>
              <option value="quantity-desc">Quantity (high–low)</option>
              <option value="quantity-asc">Quantity (low–high)</option>
            </select>
          </div>

          <div class="min-h-48 p-4" @dblclick.self="addGift">
            <div
              v-if="gifts.length"
              class="grid gap-3"
              :class="showLuggages ? '2xl:grid-cols-2' : 'sm:grid-cols-2 xl:grid-cols-3'"
              @dblclick.self="addGift"
            >
              <GiftCard v-for="gift in sortedGifts" :key="gift.id" :gift="gift" @edit="editGift(gift)" />
            </div>
            <p v-else class="pointer-events-none py-12 text-center text-sm text-rose-400">
              No gifts yet. Double-click here or use “Add gift”.
            </p>
          </div>
        </section>

        <section class="overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-sm">
          <div class="flex items-center justify-between gap-3 border-b border-rose-100 px-4 py-3">
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-bold uppercase tracking-wider text-rose-700">People</h2>
              <span class="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                {{ people.length }}
              </span>
            </div>
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
              @click="addPerson"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" class="size-3.5" aria-hidden="true">
                <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
              </svg>
              Add person
            </button>
          </div>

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
                  peopleFilter === option.value
                    ? 'bg-white text-rose-700 shadow-sm'
                    : 'text-rose-500 hover:text-rose-700'
                "
                :aria-pressed="peopleFilter === option.value"
                @click="peopleFilter = option.value"
              >
                {{ option.label }}
              </button>
            </div>
            <div class="flex items-center gap-2">
              <label for="person-sort" class="text-xs font-medium text-rose-500">Sort by</label>
              <select
                id="person-sort"
                v-model="personSort"
                class="cursor-pointer rounded-md border border-rose-200 bg-white px-2 py-1 text-xs font-medium text-rose-700 outline-none transition focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
              >
                <option value="name-asc">Name (A–Z)</option>
                <option value="name-desc">Name (Z–A)</option>
                <option value="count-desc">Assigned gifts (high–low)</option>
                <option value="count-asc">Assigned gifts (low–high)</option>
              </select>
            </div>
          </div>

          <div class="min-h-48 p-4" @dblclick.self="addPerson">
            <div
              v-if="visiblePeople.length"
              class="grid gap-3"
              :class="showLuggages ? '' : 'sm:grid-cols-2'"
              @dblclick.self="addPerson"
            >
              <PersonCard
                v-for="person in visiblePeople"
                :key="person.id"
                :person="person"
                @edit="editPerson(person)"
                @assign="dropGiftOnPerson(person.id, $event)"
                @remove="removeGiftFromPerson(person.id, $event)"
              />
            </div>
            <p v-else-if="people.length" class="pointer-events-none py-12 text-center text-sm text-rose-400">
              {{
                peopleFilter === 'assigned'
                  ? 'No one has a gift assigned yet.'
                  : 'Everyone already has a gift assigned.'
              }}
            </p>
            <p v-else class="pointer-events-none py-12 text-center text-sm text-rose-400">
              No people yet. Double-click here or use “Add person”.
            </p>
          </div>
        </section>

        <section v-if="showLuggages" class="overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-sm">
          <div class="flex items-center justify-between gap-3 border-b border-rose-100 px-4 py-3">
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-bold uppercase tracking-wider text-rose-700">Luggages</h2>
              <span class="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                {{ luggages.length }}
              </span>
            </div>
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
              @click="addLuggage"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" class="size-3.5" aria-hidden="true">
                <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
              </svg>
              Add luggage
            </button>
          </div>

          <div class="min-h-48 p-4" @dblclick.self="addLuggage">
            <div v-if="luggages.length" class="grid gap-3" @dblclick.self="addLuggage">
              <LuggageCard
                v-for="luggage in luggages"
                :key="luggage.id"
                :luggage="luggage"
                :people="people"
                @assign="dropPersonOnLuggage(luggage.id, $event)"
                @remove="removePersonFromLuggage(luggage.id, $event)"
              />
            </div>
            <p v-else class="pointer-events-none py-12 text-center text-sm text-rose-400">
              No luggages yet. Double-click here or use “Add luggage”.
            </p>
          </div>
        </section>
      </div>
    </main>

    <EditDialog v-if="editing" :item="editing" @save="save" @close="editing = null" />
    <DataDialog
      v-if="dataDialog"
      :mode="dataDialog.mode"
      :payload="dataDialog.payload"
      :error="dataDialog.error"
      @submit="importData"
      @close="dataDialog = null"
    />
  </div>
</template>
