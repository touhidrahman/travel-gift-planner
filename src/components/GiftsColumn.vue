<script setup>
import { computed, ref } from 'vue'
import GiftCard from './GiftCard.vue'
import ColumnPanel from './ColumnPanel.vue'
import SearchInput from './SearchInput.vue'
import { sortGifts, matchesName } from '../gifts.js'

const props = defineProps({
  gifts: { type: Array, required: true },
  unit: { type: String, default: 'kg' },
})
const emit = defineEmits(['add', 'edit', 'remove'])

const giftSort = ref('name-asc')
const giftFilter = ref('unassigned')
const searchOpen = ref(false)
const search = ref('')
const query = computed(() => search.value.trim().toLowerCase())

const sortedGifts = computed(() => sortGifts(props.gifts, giftSort.value))
const unassignedGifts = computed(() => sortedGifts.value.filter((gift) => gift.quantity > 0))
const assignedGifts = computed(() => sortedGifts.value.filter((gift) => gift.quantity === 0))
const visibleGifts = computed(() => {
  const base = giftFilter.value === 'assigned' ? assignedGifts.value : unassignedGifts.value
  if (!query.value) return base
  return base.filter((gift) => matchesName(gift.name, search.value))
})
const unassignedCount = computed(() => props.gifts.filter((gift) => gift.quantity > 0).length)
const assignedCount = computed(() => props.gifts.filter((gift) => gift.quantity === 0).length)
const totalWeight = computed(() => props.gifts.reduce((sum, gift) => sum + gift.weight * gift.quantity, 0))
const totalWeightLabel = computed(() => Number(totalWeight.value.toFixed(2)))

function toggleSearch() {
  searchOpen.value = !searchOpen.value
  if (!searchOpen.value) search.value = ''
}
</script>

<template>
  <ColumnPanel
    title="Gifts"
    :count="gifts.length"
    add-label="Add gift"
    searchable
    :search-open="searchOpen"
    @add="emit('add')"
    @toggle-search="toggleSearch"
  >
    <template #meta>
      <span class="whitespace-nowrap text-xs font-medium text-rose-400">{{ totalWeightLabel }} {{ unit }}</span>
    </template>

    <template #toolbar>
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-rose-100 bg-rose-50/40 px-4 py-2">
        <div
          class="inline-flex gap-0.5 rounded-lg bg-rose-100 p-0.5 text-xs font-semibold"
          role="group"
          aria-label="Filter gifts by assignment"
        >
          <button
            type="button"
            class="rounded-md px-2.5 py-1 transition focus-visible:outline-2 focus-visible:outline-rose-500"
            :class="
              giftFilter === 'unassigned' ? 'bg-white text-rose-700 shadow-sm' : 'text-rose-500 hover:text-rose-700'
            "
            :aria-pressed="giftFilter === 'unassigned'"
            @click="giftFilter = 'unassigned'"
          >
            Unassigned
            <span class="ml-1 rounded-full bg-rose-200/80 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
              {{ unassignedCount }}
            </span>
          </button>
          <button
            type="button"
            class="rounded-md px-2.5 py-1 transition focus-visible:outline-2 focus-visible:outline-rose-500"
            :class="
              giftFilter === 'assigned' ? 'bg-white text-rose-700 shadow-sm' : 'text-rose-500 hover:text-rose-700'
            "
            :aria-pressed="giftFilter === 'assigned'"
            @click="giftFilter = 'assigned'"
          >
            Assigned
            <span class="ml-1 rounded-full bg-rose-200/80 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
              {{ assignedCount }}
            </span>
          </button>
        </div>
        <div class="flex items-center gap-2">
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
      </div>

      <div v-if="searchOpen" class="border-b border-rose-100 bg-rose-50/40 px-4 py-2">
        <SearchInput v-model="search" label="Search gifts" placeholder="Search gift names" autofocus />
      </div>
    </template>

    <div
      v-if="visibleGifts.length"
      class="grid gap-3 sm:grid-cols-2"
      @dblclick.self="emit('add')"
    >
      <GiftCard
        v-for="gift in visibleGifts"
        :key="gift.id"
        :gift="gift"
        :unit="unit"
        @edit="emit('edit', gift)"
        @remove="emit('remove', gift.id)"
      />
    </div>
    <p v-else-if="gifts.length" class="pointer-events-none py-12 text-center text-sm text-rose-400">
      {{
        query
          ? 'No gifts match your search.'
          : giftFilter === 'assigned'
            ? 'No gifts are fully assigned yet.'
            : 'Every gift is fully assigned.'
      }}
    </p>
    <p v-else class="pointer-events-none py-12 text-center text-sm text-rose-400">
      No gifts yet. Double-click here or use “Add gift”.
    </p>
  </ColumnPanel>
</template>
