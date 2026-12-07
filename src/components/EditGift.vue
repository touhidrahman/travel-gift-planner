<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { hasDuplicateName } from '../gifts.js'
import EditDialogShell from './EditDialogShell.vue'

const props = defineProps({
  item: { type: Object, required: true },
  unit: { type: String, default: 'kg' },
  existing: { type: Array, default: () => [] },
})
const emit = defineEmits(['save', 'close'])

const form = reactive({ ...props.item })
const title = computed(() => `${form.id ? 'Edit' : 'Add'} gift`)
const error = ref('')
const nameInput = ref(null)

onMounted(() => nameInput.value?.focus())

function submit() {
  const name = form.name.trim()
  if (!name) {
    error.value = 'Name is required.'
    return
  }

  if (hasDuplicateName(name, props.existing, form.id)) {
    error.value = 'A gift with this name already exists.'
    return
  }

  const quantity = Number(form.quantity)
  if (!Number.isInteger(quantity) || quantity < 1) {
    error.value = 'Quantity must be a whole number of at least 1.'
    return
  }

  const weight = Number(form.weight)
  if (!Number.isFinite(weight) || weight < 0) {
    error.value = `Weight must be a number in ${props.unit} (0 or more).`
    return
  }

  emit('save', {
    ...form,
    name,
    quantity,
    weight,
    note: form.note.trim(),
  })
}
</script>

<template>
  <EditDialogShell :title="title" :error="error" @submit="submit" @close="emit('close')">
    <div>
      <label for="gift-name" class="mb-1 block text-sm font-medium text-rose-900">Gift name</label>
      <input
        id="gift-name"
        ref="nameInput"
        v-model="form.name"
        type="text"
        maxlength="80"
        placeholder="e.g. Chocolate box"
        class="w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm text-rose-950 outline-none transition placeholder:text-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
      />
    </div>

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
        <label for="gift-weight" class="mb-1 block text-sm font-medium text-rose-900">
          Weight ({{ unit }}) <span class="font-normal text-rose-400">/ea</span>
        </label>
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
  </EditDialogShell>
</template>
