<script setup lang="ts">
import { iconUrl, type Line, type InventoryCategory } from '../api'

defineProps<{
  categories: InventoryCategory[]
  line: Line
}>()
</script>

<template>
  <div class="inv-categories inv-style-vitepress">
    <div
      v-for="category in categories"
      :key="category.key"
      class="inv-category-block"
    >
      <h3 class="category-title">
        {{ category.label }}（{{ category.count }}）
      </h3>
      <div class="inventory-grid">
        <div
          v-for="item in category.items"
          :key="item.id"
          class="inventory-item"
        >
          <img
            v-if="item.icon"
            :src="iconUrl(item.icon, line)"
            :alt="item.name"
            crossOrigin="anonymous"
            loading="lazy"
          />
          <span class="item-name">{{ item.name }}</span>
          <span v-if="item.season" class="item-season">{{ item.season }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
