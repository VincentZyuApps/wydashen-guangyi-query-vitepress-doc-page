<script setup lang="ts">
import { iconUrl, type Line, type InventoryCategory } from '../api'
import type { TipBind } from '../../lib/itemTip'
import InventoryOriginalLink from '../InventoryOriginalLink.vue'

defineProps<{
  categories: InventoryCategory[]
  line: Line
  tipBind: TipBind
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
          data-tip-card
          v-on="tipBind(item)"
        >
          <img
            v-if="item.icon"
            :src="iconUrl(item.icon, line)"
            :alt="item.name"
            crossOrigin="anonymous"
            loading="lazy"
            class="inv-lxgw-icon"
          />
          <span :class="['inv-lxgw-name', { 'is-id': item.nameSource === 'id' }]">{{ item.name }}</span>
          <span v-if="item.season" class="inv-lxgw-season">{{ item.season }}</span>
          <InventoryOriginalLink :item="item" />
        </div>
      </div>
    </div>
  </div>
</template>
