<script setup>
import { ref } from 'vue'

const props = defineProps({
  gift: { type: Object, required: true },
  unit: { type: String, default: 'kg' },
})
const emit = defineEmits(['edit', 'remove'])

const dragging = ref(false)

function onDragStart(event) {
  if (props.gift.quantity < 1) return
  dragging.value = true
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', props.gift.id)
}
</script>

<template>
  <article
    :draggable="gift.quantity > 0"
    :title="gift.note || null"
    class="group relative rounded-xl border border-rose-100 bg-white p-4 shadow-sm transition"
    :class="[
      dragging ? 'opacity-40' : '',
      gift.quantity > 0
        ? 'cursor-grab hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-md active:cursor-grabbing'
        : '',
    ]"
    @dragstart="onDragStart"
    @dragend="dragging = false"
    @dblclick="emit('edit')"
  >
    <div class="absolute right-2 top-2 flex items-center gap-0.5">
      <button
        type="button"
        aria-label="Edit gift"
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
        aria-label="Remove gift"
        class="rounded-md p-1 text-rose-300 transition hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-rose-500"
        @click.stop="emit('remove')"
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

    <h3 class="truncate pr-14 text-sm font-semibold text-rose-950">{{ gift.name }}</h3>
    <p class="mt-2 flex items-center gap-2">
      <span
        v-if="gift.quantity > 0"
        class="inline-flex items-center rounded-full bg-rose-600 px-2 py-0.5 text-xs font-semibold text-white"
      >
        ×{{ gift.quantity }}
      </span>
      <span
        v-else
        class="inline-flex items-center rounded-full bg-rose-200 px-2 py-0.5 text-xs font-semibold text-rose-800"
      >
        All assigned
      </span>
      <span v-if="gift.weight > 0" class="truncate text-xs text-rose-400">{{ gift.weight }} {{ unit }}</span>
    </p>
  </article>
</template>
