<script setup>
import { onMounted, ref } from 'vue'

const props = defineProps({
  label: { type: String, required: true },
  placeholder: { type: String, default: '' },
  autofocus: { type: Boolean, default: false },
})
const text = defineModel({ type: String, default: '' })
const input = ref(null)

onMounted(() => {
  if (props.autofocus) input.value?.focus()
})
</script>

<template>
  <input
    ref="input"
    v-model="text"
    type="search"
    :aria-label="label"
    :placeholder="placeholder"
    class="w-full rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs text-rose-950 outline-none transition placeholder:text-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
  />
</template>
