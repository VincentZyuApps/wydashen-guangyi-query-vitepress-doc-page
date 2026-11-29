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
  <div class="inv-categories inv-style-apple">
    <div
      v-for="category in categories"
      :key="category.key"
      class="inv-category-block"
    >
      <div class="inv-ap-head">
        <div class="inv-ap-indicator"></div>
        <div class="inv-ap-headtext">
          <h3 class="inv-ap-title">{{ category.label }}</h3>
          <span class="inv-ap-sub">已收录 {{ category.count }} 件物品</span>
        </div>
      </div>
      <div class="inv-ap-grid">
        <div
          v-for="item in category.items"
          :key="item.id"
          class="inv-ap-card"
          data-tip-card
          v-on="tipBind(item)"
        >
          <div class="inv-ap-icon-wrap">
            <img
              v-if="item.icon"
              :src="iconUrl(item.icon, line)"
              :alt="item.name"
              crossOrigin="anonymous"
              loading="lazy"
              class="inv-ap-icon"
            />
          </div>
          <div class="inv-ap-info">
            <span :class="['inv-ap-name', { 'is-id': item.nameSource === 'id' }]">{{ item.name }}</span>
            <span v-if="item.season" class="inv-ap-season">{{ item.season }}</span>
          </div>
          <InventoryOriginalLink :item="item" />
        </div>
      </div>
    </div>
  </div>
</template>
