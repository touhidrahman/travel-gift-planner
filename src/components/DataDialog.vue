<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  mode: { type: String, required: true },
  payload: { type: String, default: '' },
  error: { type: String, default: '' },
})
const emit = defineEmits(['close', 'submit'])

const text = ref('')
const copied = ref(false)
const exportArea = ref(null)
const fileInput = ref(null)
let copyTimer

function onKeydown(event) {
  if (event.key === 'Escape') emit('close')
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  clearTimeout(copyTimer)
})

async function copy() {
  try {
    await navigator.clipboard.writeText(props.payload)
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => (copied.value = false), 2000)
  } catch {
    exportArea.value?.select()
  }
}

function download() {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([props.payload], { type: 'application/json' }))
  link.download = 'gift-planner.json'
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(link.href)
}

async function upload(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  emit('submit', await file.text())
}
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-rose-950/40 p-4 backdrop-blur-sm"
      @click.self="emit('close')"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="data-dialog-title"
        class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
      >
        <div class="flex items-center justify-between">
          <h2 id="data-dialog-title" class="text-lg font-bold text-rose-950">
            {{ mode === 'export' ? 'Export data' : 'Import data' }}
          </h2>
          <button
            type="button"
            aria-label="Close dialog"
            class="rounded-md p-1 text-rose-400 transition hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-rose-500"
            @click="emit('close')"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" class="size-5" aria-hidden="true">
              <path
                d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z"
              />
            </svg>
          </button>
        </div>

        <template v-if="mode === 'export'">
          <textarea
            ref="exportArea"
            readonly
            :value="payload"
            rows="14"
            aria-label="Exported JSON data"
            class="mt-5 w-full resize-none rounded-lg border border-rose-200 bg-rose-50/50 p-3 font-mono text-xs leading-relaxed text-rose-950 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
            @focus="$event.target.select()"
          ></textarea>
          <div class="mt-4 flex justify-end gap-2">
            <button
              type="button"
              class="rounded-lg px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
              @click="emit('close')"
            >
              Close
            </button>
            <button
              type="button"
              class="rounded-lg bg-rose-100 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
              @click="download"
            >
              Download
            </button>
            <button
              type="button"
              class="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
              @click="copy"
            >
              {{ copied ? 'Copied!' : 'Copy JSON' }}
            </button>
          </div>
        </template>

        <form v-else class="mt-5" @submit.prevent="emit('submit', text)">
          <textarea
            v-model="text"
            rows="14"
            autofocus
            placeholder='{ "gifts": [...], "people": [...] }'
            aria-label="JSON data to import"
            class="w-full resize-none rounded-lg border border-rose-200 bg-rose-50/50 p-3 font-mono text-xs leading-relaxed text-rose-950 outline-none transition placeholder:text-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
          ></textarea>
          <p class="mt-2 text-xs text-rose-500">Paste exported Gift Planner JSON. This replaces everything currently saved.</p>
          <p v-if="error" role="alert" class="mt-2 text-sm font-medium text-rose-700">{{ error }}</p>
          <div class="mt-4 flex items-center justify-end gap-2">
            <button
              type="button"
              class="mr-auto rounded-lg bg-rose-100 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
              @click="fileInput.click()"
            >
              Upload JSON
            </button>
            <button
              type="button"
              class="rounded-lg px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
              @click="emit('close')"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
            >
              Import
            </button>
          </div>
          <input
            ref="fileInput"
            type="file"
            accept=".json,application/json"
            class="hidden"
            aria-label="Upload a JSON file"
            @change="upload"
          />
        </form>
      </div>
    </div>
  </Teleport>
</template>
