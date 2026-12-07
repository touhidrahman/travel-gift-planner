<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

const props = defineProps({
  item: { type: Object, required: true },
})
const emit = defineEmits(['save', 'close'])

const form = reactive({ ...props.item })
const isGift = computed(() => form.kind === 'gift')
const isLuggage = computed(() => form.kind === 'luggage')
const title = computed(
  () => `${form.id ? 'Edit' : 'Add'} ${isGift.value ? 'gift' : isLuggage.value ? 'luggage' : 'person'}`,
)
const nameId = computed(() => `${form.kind}-name`)
const nameLabel = computed(() => (isGift.value ? 'Gift name' : isLuggage.value ? 'Luggage name' : 'Person name'))
const namePlaceholder = computed(() =>
  isGift.value ? 'e.g. Chocolate box' : isLuggage.value ? 'e.g. Carry-on' : 'e.g. Alice',
)
const error = ref('')
const nameInput = ref(null)

function onKeydown(event) {
  if (event.key === 'Escape') emit('close')
}

onMounted(() => {
  nameInput.value?.focus()
  document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))

function submit() {
  const name = form.name.trim()
  if (!name) {
    error.value = 'Name is required.'
    return
  }

  if (isGift.value) {
    const quantity = Number(form.quantity)
    if (!Number.isInteger(quantity) || quantity < 1) {
      error.value = 'Quantity must be a whole number of at least 1.'
      return
    }
    const weight = Number(form.weight)
    if (!Number.isFinite(weight) || weight < 0) {
      error.value = 'Weight must be a number in kg (0 or more).'
      return
    }
    emit('save', {
      ...form,
      name,
      quantity,
      weight,
      note: form.note.trim(),
    })
    return
  }

  if (isLuggage.value) {
    const capacity = Number(form.capacity)
    if (!Number.isFinite(capacity) || capacity <= 0) {
      error.value = 'Capacity must be a number in kg greater than 0.'
      return
    }
    emit('save', { ...form, name, capacity })
    return
  }

  emit('save', { ...form, name })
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
        aria-labelledby="dialog-title"
        class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div class="flex items-center justify-between">
          <h2 id="dialog-title" class="text-lg font-bold text-rose-950">{{ title }}</h2>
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

        <form class="mt-5 space-y-4" @submit.prevent="submit">
          <div>
            <label :for="nameId" class="mb-1 block text-sm font-medium text-rose-900">
              {{ nameLabel }}
            </label>
            <input
              :id="nameId"
              ref="nameInput"
              v-model="form.name"
              type="text"
              maxlength="80"
              class="w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm text-rose-950 outline-none transition placeholder:text-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
              :placeholder="namePlaceholder"
            />
          </div>

          <template v-if="isGift">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label for="gift-quantity" class="mb-1 block text-sm font-medium text-rose-900">Quantity</label>
                <input
                  id="gift-quantity"
                  v-model.number="form.quantity"
                  type="number"
                  min="1"
                  step="1"
                  class="w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm text-rose-950 outline-none transition focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
                />
              </div>
              <div>
                <label for="gift-weight" class="mb-1 block text-sm font-medium text-rose-900">Weight (kg)</label>
                <input
                  id="gift-weight"
                  v-model.number="form.weight"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 0.5"
                  class="w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm text-rose-950 outline-none transition placeholder:text-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
                />
              </div>
            </div>
            <div>
              <label for="gift-note" class="mb-1 block text-sm font-medium text-rose-900">Note</label>
              <textarea
                id="gift-note"
                v-model="form.note"
                rows="3"
                maxlength="500"
                placeholder="Anything worth remembering"
                class="w-full resize-none rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm text-rose-950 outline-none transition placeholder:text-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
              ></textarea>
            </div>
          </template>

          <template v-else-if="isLuggage">
            <div>
              <label for="luggage-capacity" class="mb-1 block text-sm font-medium text-rose-900">Capacity (kg)</label>
              <input
                id="luggage-capacity"
                v-model.number="form.capacity"
                type="number"
                min="0.1"
                step="0.1"
                placeholder="e.g. 23"
                class="w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm text-rose-950 outline-none transition placeholder:text-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
              />
            </div>
          </template>

          <p v-if="error" role="alert" class="text-sm font-medium text-rose-700">{{ error }}</p>

          <div class="flex justify-end gap-2 pt-1">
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
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>
