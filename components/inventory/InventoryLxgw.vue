<script setup lang="ts">
import { iconUrl, NAME_SOURCE_LABELS, type Line, type InventoryCategory } from '../api'

defineProps<{
  categories: InventoryCategory[]
  line: Line
  showSource?: boolean
}>()
</script>

<template>
  <div class="inv-categories inv-style-lxgw">
    <div
      v-for="category in categories"
      :key="category.key"
      class="inv-category-block"
    >
      <div class="inv-lxgw-head">
        <span class="inv-lxgw-tag">✦</span>
        <span class="inv-lxgw-title">{{ category.label }}</span>
        <span class="inv-lxgw-stats">共 {{ category.count }} 件</span>
      </div>
      <div class="inv-lxgw-grid">
        <div
          v-for="item in category.items"
          :key="item.id"
          class="inv-lxgw-card"
        >
          <img
            v-if="item.icon"
            :src="iconUrl(item.icon, line)"
            :alt="item.name"
            crossOrigin="anonymous"
            loading="lazy"
            class="inv-lxgw-icon"
          />
          <span class="inv-lxgw-name">{{ item.name }}</span>
          <span v-if="item.season" class="inv-lxgw-season">{{ item.season }}</span>
          <span v-if="showSource && item.nameSource" class="inv-lxgw-source">
            {{ NAME_SOURCE_LABELS[item.nameSource] || item.nameSource }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
