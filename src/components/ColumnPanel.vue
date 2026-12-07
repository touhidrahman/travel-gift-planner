<script setup>
defineProps({
  title: { type: String, required: true },
  count: { type: Number, required: true },
  addLabel: { type: String, required: true },
})
defineEmits(['add'])
</script>

<template>
  <section class="overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-sm">
    <div class="flex items-center justify-between gap-3 border-b border-rose-100 px-4 py-3">
      <div class="flex items-center gap-2">
        <h2 class="text-sm font-bold uppercase tracking-wider text-rose-700">{{ title }}</h2>
        <span class="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">{{ count }}</span>
        <slot name="meta" />
      </div>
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

    <slot name="toolbar" />

    <div
      class="min-h-48 max-h-[60vh] overflow-y-auto overscroll-contain p-4 print:max-h-none print:overflow-visible"
      @dblclick.self="$emit('add')"
    >
      <slot />
    </div>
  </section>
</template>
