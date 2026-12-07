<script setup>
import LuggageCard from './LuggageCard.vue'
import ColumnPanel from './ColumnPanel.vue'

defineProps({
  luggages: { type: Array, required: true },
  people: { type: Array, required: true },
})
const emit = defineEmits(['add', 'assign', 'remove', 'delete'])
</script>

<template>
  <ColumnPanel title="Luggages" :count="luggages.length" add-label="Add luggage" @add="emit('add')">
    <div v-if="luggages.length" class="grid gap-3" @dblclick.self="emit('add')">
      <LuggageCard
        v-for="luggage in luggages"
        :key="luggage.id"
        :luggage="luggage"
        :people="people"
        @assign="emit('assign', luggage.id, $event)"
        @remove="emit('remove', luggage.id, $event)"
        @delete="emit('delete', luggage.id)"
      />
    </div>
    <p v-else class="pointer-events-none py-12 text-center text-sm text-rose-400">
      No luggages yet. Double-click here or use “Add luggage”.
    </p>
  </ColumnPanel>
</template>
