<script setup>
defineProps({
  title: { type: String, required: true },
  count: { type: Number, required: true },
  addLabel: { type: String, required: true },
  searchable: { type: Boolean, default: false },
  searchOpen: { type: Boolean, default: false },
})
defineEmits(['add', 'toggle-search'])
</script>

<template>
  <section class="overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-sm">
    <div class="flex items-center justify-between gap-3 border-b border-rose-100 px-4 py-3">
      <div class="flex items-center gap-2">
        <h2 class="text-sm font-bold uppercase tracking-wider text-rose-700">{{ title }}</h2>
        <span class="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">{{ count }}</span>
        <slot name="meta" />
      </div>
      <div class="flex shrink-0 items-center gap-2">
        <button
          v-if="searchable"
          type="button"
          class="rounded-full border p-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
          :class="
            searchOpen
              ? 'border-rose-600 bg-rose-600 text-white'
              : 'border-rose-200 text-rose-500 hover:bg-rose-50 hover:text-rose-700'
          "
          :aria-label="`Search ${title.toLowerCase()}`"
          :aria-expanded="searchOpen"
          @click="$emit('toggle-search')"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" class="size-4" aria-hidden="true">
            <path
              fill-rule="evenodd"
              d="M9 3.5a5.5 5.5 0 1 0 3.477 9.766l3.129 3.128a.75.75 0 1 0 1.06-1.06l-3.128-3.129A5.5 5.5 0 0 0 9 3.5ZM5 9a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z"
              clip-rule="evenodd"
            />
          </svg>
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
          @click="$emit('add')"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" class="size-3.5" aria-hidden="true">
            <path
              d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z"
            />
          </svg>
          {{ addLabel }}
        </button>
      </div>
    </div>

    <slot name="toolbar" />

    <div
      class="min-h-48 max-h-[60vh] overflow-y-auto overscroll-contain p-4 print:max-h-none print:overflow-visible"
      @dblclick.self="$emit('add')"
    >
      <slot />
    </div>
  </section>
</template>
