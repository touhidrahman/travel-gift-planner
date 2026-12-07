<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { hasDuplicateName } from '../gifts.js'
import EditDialogShell from './EditDialogShell.vue'

const props = defineProps({
  item: { type: Object, required: true },
  existing: { type: Array, default: () => [] },
})
const emit = defineEmits(['save', 'close'])

const form = reactive({ ...props.item })
const title = computed(() => `${form.id ? 'Edit' : 'Add'} person`)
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
    error.value = 'A person with this name already exists.'
    return
  }

  emit('save', { ...form, name })
}
</script>

<template>
  <EditDialogShell :title="title" :error="error" @submit="submit" @close="emit('close')">
    <div>
      <label for="person-name" class="mb-1 block text-sm font-medium text-rose-900">Person name</label>
      <input
        id="person-name"
        ref="nameInput"
        v-model="form.name"
        type="text"
        maxlength="80"
        placeholder="e.g. Alice"
        class="w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm text-rose-950 outline-none transition placeholder:text-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
      />
    </div>
  </EditDialogShell>
</template>
