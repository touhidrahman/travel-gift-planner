import { computed, ref, watch } from 'vue'
import {
  assignGift,
  assignPersonToLuggage,
  deleteLuggage as deleteLuggageState,
  deletePerson as deletePersonState,
  parseGiftCenter,
  removeGift,
  uid,
  unassignGift,
  unassignPersonFromLuggage,
} from '../gifts.js'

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
    unit: 'kg',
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

export function useGiftCenter() {
  const initial = loadState()
  const gifts = ref(initial.gifts)
  const people = ref(initial.people)
  const luggages = ref(initial.luggages)
  const unit = ref(initial.unit ?? 'kg')

  watch(
    [gifts, people, luggages, unit],
    () => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ gifts: gifts.value, people: people.value, luggages: luggages.value, unit: unit.value }),
        )
      } catch {
        // Storage can be unavailable (private mode / quota); the app still works in memory.
      }
    },
    { deep: true },
  )

  const exportPayload = computed(() =>
    JSON.stringify(
      { gifts: gifts.value, people: people.value, luggages: luggages.value, unit: unit.value },
      null,
      2,
    ),
  )

  function saveItem(form) {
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
  }

  function dropGift(personId, giftId) {
    assignGift({ gifts: gifts.value, people: people.value }, personId, giftId)
  }

  function restoreGift(personId, assignmentId) {
    unassignGift({ gifts: gifts.value, people: people.value }, personId, assignmentId)
  }

  function dropPersonOnLuggage(luggageId, personId) {
    assignPersonToLuggage({ luggages: luggages.value, people: people.value }, luggageId, personId)
  }

  function removePersonFromLuggage(luggageId, personId) {
    unassignPersonFromLuggage(luggages.value, luggageId, personId)
  }

  function deleteGift(giftId) {
    removeGift({ gifts: gifts.value, people: people.value }, giftId)
  }

  function deletePerson(personId) {
    deletePersonState({ gifts: gifts.value, people: people.value, luggages: luggages.value }, personId)
  }

  function deleteLuggage(luggageId) {
    deleteLuggageState(luggages.value, luggageId)
  }

  function clearAll() {
    gifts.value = []
    people.value = []
    luggages.value = []
  }

  function importState(raw) {
    const result = parseGiftCenter(raw)
    if (result.error) return result.error
    gifts.value = result.data.gifts
    people.value = result.data.people
    luggages.value = result.data.luggages
    unit.value = result.data.unit
    return ''
  }

  return {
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
  }
}
