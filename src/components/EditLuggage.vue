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
const title = computed(() => `${form.id ? 'Edit' : 'Add'} luggage`)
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
    error.value = 'A luggage with this name already exists.'
    return
  }

  const capacity = Number(form.capacity)
  if (!Number.isFinite(capacity) || capacity <= 0) {
    error.value = `Capacity must be a number in ${props.unit} greater than 0.`
    return
  }

  emit('save', { ...form, name, capacity })
}
</script>

<template>
  <EditDialogShell :title="title" :error="error" @submit="submit" @close="emit('close')">
    <div>
      <label for="luggage-name" class="mb-1 block text-sm font-medium text-rose-900">Luggage name</label>
      <input
        id="luggage-name"
        ref="nameInput"
        v-model="form.name"
        type="text"
        maxlength="80"
        placeholder="e.g. Carry-on"
        class="w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm text-rose-950 outline-none transition placeholder:text-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
      />
    </div>

    <div>
      <label for="luggage-capacity" class="mb-1 block text-sm font-medium text-rose-900">Capacity ({{ unit }})</label>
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
  </EditDialogShell>
</template>
