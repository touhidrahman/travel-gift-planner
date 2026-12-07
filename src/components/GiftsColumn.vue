<script setup>
import { computed, ref } from 'vue'
import GiftCard from './GiftCard.vue'
import ColumnPanel from './ColumnPanel.vue'
import { sortGifts } from '../gifts.js'

const props = defineProps({
  gifts: { type: Array, required: true },
  showLuggages: { type: Boolean, default: false },
})
const emit = defineEmits(['add', 'edit', 'remove'])

const giftSort = ref('name-asc')
const sortedGifts = computed(() => sortGifts(props.gifts, giftSort.value))
</script>

<template>
  <ColumnPanel title="Gifts" :count="gifts.length" add-label="Add gift" @add="emit('add')">
    <template #toolbar>
      <div class="flex items-center justify-end gap-2 border-b border-rose-100 bg-rose-50/40 px-4 py-2">
        <label for="gift-sort" class="text-xs font-medium text-rose-500">Sort by</label>
        <select
          id="gift-sort"
          v-model="giftSort"
          class="w-40 cursor-pointer rounded-md border border-rose-200 bg-white px-2 py-1 text-xs font-medium text-rose-700 outline-none transition focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
        >
          <option value="name-asc">Name (A–Z)</option>
          <option value="name-desc">Name (Z–A)</option>
          <option value="quantity-desc">Quantity (high–low)</option>
          <option value="quantity-asc">Quantity (low–high)</option>
        </select>
      </div>
    </template>

    <div
      v-if="gifts.length"
      class="grid gap-3"
      :class="showLuggages ? '2xl:grid-cols-2' : 'sm:grid-cols-2 xl:grid-cols-3'"
      @dblclick.self="emit('add')"
    >
      <GiftCard
        v-for="gift in sortedGifts"
        :key="gift.id"
        :gift="gift"
        @edit="emit('edit', gift)"
        @remove="emit('remove', gift.id)"
      />
    </div>
    <p v-else class="pointer-events-none py-12 text-center text-sm text-rose-400">
      No gifts yet. Double-click here or use “Add gift”.
    </p>
  </ColumnPanel>
</template>
