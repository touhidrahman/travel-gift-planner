<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  person: { type: Object, required: true },
  inLuggage: { type: Boolean, default: false },
})
const emit = defineEmits(['edit', 'assign', 'remove', 'delete'])

const over = ref(false)
const dragging = ref(false)
let depth = 0

const initial = computed(() => props.person.name.trim().charAt(0).toUpperCase() || '?')

function onDragStart(event) {
  dragging.value = true
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('application/x-gift-center-person', props.person.id)
}

function onDragEnter(event) {
  if (!event.dataTransfer.types.includes('text/plain')) return
  depth += 1
  over.value = true
}

function onDragOver(event) {
  if (!event.dataTransfer.types.includes('text/plain')) return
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
  const giftId = event.dataTransfer.getData('text/plain')
  if (giftId) emit('assign', giftId)
}
</script>

<template>
  <article
    draggable="true"
    :title="inLuggage ? 'This person is in a luggage' : 'Drag onto a luggage'"
    class="rounded-xl border p-4 shadow-sm transition"
    :class="[
      over
        ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-300'
        : inLuggage
          ? 'border-rose-200 bg-rose-100/70 hover:border-rose-300'
          : 'border-rose-100 bg-white hover:border-rose-300',
      dragging ? 'opacity-40' : '',
    ]"
    @dragstart="onDragStart"
    @dragend="dragging = false"
    @dragenter.prevent="onDragEnter"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
    @dblclick="emit('edit')"
  >
    <div class="flex items-center gap-3">
      <div
        class="grid size-9 shrink-0 place-items-center rounded-full bg-rose-100 text-sm font-bold text-rose-700"
        aria-hidden="true"
      >
        {{ initial }}
      </div>
      <h3 class="min-w-0 flex-1 truncate text-sm font-semibold text-rose-950">{{ person.name }}</h3>
      <div class="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          aria-label="Edit person"
          class="rounded-md p-1 text-rose-300 transition hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-rose-500"
          @click.stop="emit('edit')"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" class="size-4" aria-hidden="true">
            <path
              d="m5.433 13.917 1.262-3.155A4 4 0 0 1 7.58 9.42l6.92-6.918a2.121 2.121 0 0 1 3 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 0 1-.65-.65Z"
            />
            <path
              d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0 0 10 3H4.75A2.75 2.75 0 0 0 2 5.75v9.5A2.75 2.75 0 0 0 4.75 18h9.5A2.75 2.75 0 0 0 17 15.25V10a.75.75 0 0 0-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5Z"
            />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Delete person"
          class="rounded-md p-1 text-rose-300 transition hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-rose-500"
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
    </div>

    <ul v-if="person.assignments.length" class="mt-3 flex flex-wrap gap-1.5" @dblclick.stop>
      <li v-for="assignment in person.assignments" :key="assignment.id">
        <span
          class="inline-flex items-center gap-1 rounded-full bg-rose-100 py-1 pl-2.5 pr-1 text-xs font-medium text-rose-800"
        >
          {{ assignment.name }}
          <button
            type="button"
            class="rounded-full p-0.5 text-rose-500 transition hover:bg-rose-200 hover:text-rose-900 focus-visible:outline-2 focus-visible:outline-rose-500"
            :aria-label="`Remove ${assignment.name}`"
            @click.stop="emit('remove', assignment.id)"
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
    <p v-else class="mt-3 rounded-lg border border-dashed border-rose-200 px-3 py-2 text-center text-xs text-rose-400">
      Drop a gift here
    </p>
  </article>
</template>
