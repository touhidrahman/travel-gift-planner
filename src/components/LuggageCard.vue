<script setup>
import { computed, ref } from 'vue'
import { luggageWeight, personGiftWeight } from '../gifts.js'

const props = defineProps({
  luggage: { type: Object, required: true },
  people: { type: Array, required: true },
  unit: { type: String, default: 'kg' },
})
const emit = defineEmits(['assign', 'remove', 'delete'])

const over = ref(false)
let depth = 0

const members = computed(() =>
  props.luggage.personIds.map((id) => props.people.find((p) => p.id === id)).filter(Boolean),
)
const totalWeight = computed(() => luggageWeight(props.luggage, props.people))
const overCapacity = computed(() => totalWeight.value > props.luggage.capacity)
const barWidth = computed(() => Math.min((totalWeight.value / props.luggage.capacity) * 100, 100))

function formatWeight(value) {
  return Number(value.toFixed(2))
}

function onDragEnter(event) {
  if (!event.dataTransfer.types.includes('application/x-gift-center-person')) return
  depth += 1
  over.value = true
}

function onDragOver(event) {
  if (!event.dataTransfer.types.includes('application/x-gift-center-person')) return
  event.preventDefault()
  event.dataTransfer.dropEffect = 'move'
}

function onDragLeave() {
  depth = Math.max(0, depth - 1)
  if (depth === 0) over.value = false
}

function onDrop(event) {
  event.preventDefault()
  depth = 0
  over.value = false
  const personId = event.dataTransfer.getData('application/x-gift-center-person')
  if (personId) emit('assign', personId)
}
</script>

<template>
  <article
    class="rounded-xl border bg-white p-4 shadow-sm transition"
    :class="over ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-300' : 'border-rose-100 hover:border-rose-300'"
    @dragenter.prevent="onDragEnter"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <div class="flex items-center gap-1">
          <h3 class="min-w-0 truncate text-sm font-semibold text-rose-950">{{ luggage.name }}</h3>
          <button
            type="button"
            aria-label="Delete luggage"
            class="shrink-0 rounded-md p-1 text-rose-300 transition hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-rose-500"
            @click.stop="emit('delete')"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" class="size-4" aria-hidden="true">
              <path
                fill-rule="evenodd"
                d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482 41.03 41.03 0 0 0-2.365-.298V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z"
                clip-rule="evenodd"
              />
            </svg>
          </button>
        </div>
        <p class="mt-0.5 text-xs text-rose-500">
          {{ members.length }} {{ members.length === 1 ? 'person' : 'people' }}
        </p>
      </div>
      <div class="shrink-0 text-right">
        <p class="text-base font-bold" :class="overCapacity ? 'text-rose-700' : 'text-rose-950'">
          {{ formatWeight(totalWeight) }}<span class="text-xs font-medium text-rose-400"> / {{ luggage.capacity }} {{ unit }}</span>
        </p>
        <p v-if="overCapacity" class="text-xs font-medium text-rose-600">Over capacity</p>
      </div>
    </div>

    <div class="mt-3 h-2 overflow-hidden rounded-full bg-rose-100">
      <div
        class="h-full rounded-full transition-all"
        :class="overCapacity ? 'bg-rose-600' : 'bg-rose-400'"
        :style="{ width: barWidth + '%' }"
      ></div>
    </div>

    <ul v-if="members.length" class="mt-3 space-y-1.5">
      <li
        v-for="person in members"
        :key="person.id"
        class="flex items-center justify-between gap-2 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs"
      >
        <span class="truncate font-medium text-rose-800">{{ person.name }}</span>
        <span class="flex shrink-0 items-center gap-1.5 text-rose-500">
          {{ formatWeight(personGiftWeight(person)) }} {{ unit }}
          <button
            type="button"
            class="rounded-full p-0.5 text-rose-400 transition hover:bg-rose-200 hover:text-rose-800 focus-visible:outline-2 focus-visible:outline-rose-500"
            :aria-label="`Remove ${person.name} from ${luggage.name}`"
            @click.stop="emit('remove', person.id)"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" class="size-3.5" aria-hidden="true">
              <path
                d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z"
              />
            </svg>
          </button>
        </span>
      </li>
    </ul>
    <p v-else class="mt-3 rounded-lg border border-dashed border-rose-200 px-3 py-3 text-center text-xs text-rose-400">
      Drag a person here
    </p>
  </article>
</template>
