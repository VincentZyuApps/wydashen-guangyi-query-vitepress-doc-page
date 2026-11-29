<script setup lang="ts">
import { computed } from 'vue'
import { originalIconUrl, type InventoryItem } from './api'

const props = defineProps<{ item: InventoryItem }>()
const href = computed(() => originalIconUrl(props.item.icon))
</script>

<template>
  <a
    v-if="href"
    class="inv-original-link"
    :href="href"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="在新标签打开网易原图"
    title="在新标签打开网易原图"
    data-export-ignore="true"
    @click.stop
    @pointerdown.stop
  >
    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" aria-hidden="true">
      <path
        d="M8 16 16 8M9 8h7v7"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </a>
</template>
