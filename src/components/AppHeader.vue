<script setup>
defineEmits(['reset', 'import', 'export', 'print'])
</script>

<template>
  <header class="bg-gradient-to-br from-rose-600 via-rose-700 to-pink-800 text-white shadow-sm">
    <div class="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-4 sm:px-6">
      <div class="grid size-10 shrink-0 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25">
        <svg viewBox="0 0 24 24" fill="currentColor" class="size-5" aria-hidden="true">
          <path
            d="M9.375 3a1.875 1.875 0 0 0 0 3.75h1.875v1.5H5.25A1.75 1.75 0 0 0 3.5 10v2.25h6.94a2.25 2.25 0 0 1 4.12 0h6.94V10a1.75 1.75 0 0 0-1.75-1.75h-6V6.75h1.875a1.875 1.875 0 1 0 0-3.75 3.75 3.75 0 0 0-3 1.5 3.75 3.75 0 0 0-3-1.5Z"
          />
          <path
            d="M3.5 13.75v4.5c0 .966.784 1.75 1.75 1.75h5.5v-6.25h-7.25ZM12.75 20h5.5a1.75 1.75 0 0 0 1.75-1.75v-4.5h-7.25V20Z"
          />
        </svg>
      </div>
      <div class="min-w-0 flex-1">
        <h1 class="text-xl font-extrabold tracking-tight sm:text-2xl">Travel Gift Planner</h1>
        <p class="text-sm text-rose-100">Plan gift logistics for loved ones when flying or traveling</p>
      </div>
      <div class="ml-auto flex flex-wrap items-center gap-2 max-sm:w-full max-sm:justify-between">
        <button
          type="button"
          class="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-inset ring-white/30 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
          @click="$emit('reset')"
        >
          Reset
        </button>
        <button
          type="button"
          class="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-inset ring-white/30 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
          @click="$emit('import')"
        >
          Import
        </button>
        <button
          type="button"
          class="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-inset ring-white/30 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
          @click="$emit('export')"
        >
          Export
        </button>
        <button
          type="button"
          class="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-inset ring-white/30 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
          @click="$emit('print')"
        >
          Print
        </button>
      </div>
    </div>
  </header>
</template>
