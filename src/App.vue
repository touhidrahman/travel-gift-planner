<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import AppHeader from './components/AppHeader.vue'
import GiftsColumn from './components/GiftsColumn.vue'
import PeopleColumn from './components/PeopleColumn.vue'
import LuggagesColumn from './components/LuggagesColumn.vue'
import EditGift from './components/EditGift.vue'
import EditPerson from './components/EditPerson.vue'
import EditLuggage from './components/EditLuggage.vue'
import DataDialog from './components/DataDialog.vue'
import { useGiftCenter } from './composables/useGiftCenter.js'

const {
  gifts,
  people,
  luggages,
  unit,
  exportPayload,
  saveItem,
  dropGift,
  restoreGift,
  dropPersonOnLuggage,
  removePersonFromLuggage,
  deleteGift,
  deletePerson,
  deleteLuggage,
  clearAll,
  importState,
} = useGiftCenter()

const showLuggages = ref(false)
const editing = ref(null)
const dataDialog = ref(null)

const assignedPersonIds = computed(() => luggages.value.flatMap((luggage) => luggage.personIds))

const shortcuts = [
  { key: 'G', label: 'Create gift' },
  { key: 'P', label: 'Create person' },
  { key: 'H', label: 'Toggle luggage column' },
  { key: 'L', label: 'Create luggage' },
]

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
  saveItem(form)
  editing.value = null
}

function removeGift(giftId) {
  if (!confirm('Remove this gift? Any units assigned to people will be removed too.')) return
  deleteGift(giftId)
}

function removePerson(personId) {
  if (!confirm('Delete this person? Their assigned gifts will return to the gift list.')) return
  deletePerson(personId)
}

function removeLuggage(luggageId) {
  if (!confirm('Delete this luggage? People and gifts will stay as they are.')) return
  deleteLuggage(luggageId)
}

function resetData() {
  if (!confirm('Reset all gifts, people, and luggages? This cannot be undone.')) return
  clearAll()
}

function openExport() {
  dataDialog.value = { mode: 'export', payload: exportPayload.value, error: '' }
}

function openImport() {
  dataDialog.value = { mode: 'import', payload: '', error: '' }
}

function importData(raw) {
  const error = importState(raw)
  if (error) {
    dataDialog.value.error = error
    return
  }
  dataDialog.value = null
}

function printPage() {
  window.print()
}

function onKeydown(event) {
  if (editing.value || dataDialog.value) return
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return

  const target = event.target
  if (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  ) {
    return
  }

  switch (event.key.toLowerCase()) {
    case 'g':
      addGift()
      break
    case 'p':
      addPerson()
      break
    case 'h':
      showLuggages.value = !showLuggages.value
      break
    case 'l':
      showLuggages.value = true
      addLuggage()
      break
    default:
      return
  }

  event.preventDefault()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="min-h-screen bg-rose-50 text-rose-950">
    <AppHeader @reset="resetData" @import="openImport" @export="openExport" @print="printPage" />

    <main class="mx-auto max-w-7xl px-4 pt-6 pb-20 sm:px-6">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0">
          <p class="text-sm text-rose-500">Add your gift inventory and people first. Then drag gifts onto people. Double-click any card to edit it.</p>
          <p class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-rose-400">
            <span class="font-medium">Shortcuts:</span>
            <span v-for="shortcut in shortcuts" :key="shortcut.key">
              <kbd class="rounded border border-rose-200 bg-white px-1 font-sans text-[10px] font-semibold text-rose-600">
                {{ shortcut.key }}
              </kbd>
              {{ shortcut.label }}
            </span>
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <div class="flex items-center gap-2">
            <span class="text-xs font-medium text-rose-500">Weight Unit</span>
            <div
              class="inline-flex gap-0.5 rounded-lg bg-rose-100 p-0.5 text-xs font-semibold"
              role="group"
              aria-label="Weight unit"
            >
              <button
                type="button"
                class="rounded-md px-2.5 py-1 transition focus-visible:outline-2 focus-visible:outline-rose-500"
                :class="unit === 'kg' ? 'bg-white text-rose-700 shadow-sm' : 'text-rose-500 hover:text-rose-700'"
                :aria-pressed="unit === 'kg'"
                @click="unit = 'kg'"
              >
                Kg
              </button>
              <button
                type="button"
                class="rounded-md px-2.5 py-1 transition focus-visible:outline-2 focus-visible:outline-rose-500"
                :class="unit === 'lbs' ? 'bg-white text-rose-700 shadow-sm' : 'text-rose-500 hover:text-rose-700'"
                :aria-pressed="unit === 'lbs'"
                @click="unit = 'lbs'"
              >
                Lbs
              </button>
            </div>
          </div>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 shadow-sm transition hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
            @click="showLuggages = !showLuggages"
          >
            {{ showLuggages ? 'Hide Luggage Column' : 'Show Luggage Column' }}
          </button>
        </div>
      </div>

      <div class="grid items-start gap-6" :class="showLuggages ? 'lg:grid-cols-3' : 'lg:grid-cols-2'">
        <GiftsColumn
          :gifts="gifts"
          :unit="unit"
          @add="addGift"
          @edit="editGift"
          @remove="removeGift"
        />
        <PeopleColumn
          :people="people"
          :assigned-person-ids="assignedPersonIds"
          :show-luggages="showLuggages"
          @add="addPerson"
          @edit="editPerson"
          @assign="dropGift"
          @remove="restoreGift"
          @delete="removePerson"
        />
        <LuggagesColumn
          v-if="showLuggages"
          :luggages="luggages"
          :people="people"
          :unit="unit"
          @add="addLuggage"
          @assign="dropPersonOnLuggage"
          @remove="removePersonFromLuggage"
          @delete="removeLuggage"
        />
      </div>
    </main>

    <footer
      class="fixed inset-x-0 bottom-0 z-20 border-t border-rose-100 bg-rose-50/95 py-3 text-center text-xs text-rose-400 backdrop-blur print:static print:border-0"
    >
      Developed with <span aria-hidden="true">❤️</span> by
      <a
        href="https://touhidrahman.me"
        target="_blank"
        rel="noopener noreferrer"
        class="font-medium text-rose-600 underline-offset-2 transition hover:underline"
      >
        Touhid Rahman
      </a>
    </footer>

    <EditGift
      v-if="editing?.kind === 'gift'"
      :item="editing"
      :unit="unit"
      :existing="gifts"
      @save="save"
      @close="editing = null"
    />
    <EditPerson
      v-else-if="editing?.kind === 'person'"
      :item="editing"
      :existing="people"
      @save="save"
      @close="editing = null"
    />
    <EditLuggage
      v-else-if="editing?.kind === 'luggage'"
      :item="editing"
      :unit="unit"
      :existing="luggages"
      @save="save"
      @close="editing = null"
    />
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
