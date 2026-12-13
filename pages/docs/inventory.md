---
title: 衣柜查询
aside: false
outline: false
class: query-page
---

# 衣柜查询

::: warning 接口稳定性提示
衣柜查询接口目前**不稳定**，可能出现长时间“查询中”、503 或会话失效提示。当前优先保障光翼查询，衣柜接口会尽力自动恢复。遇到问题请到 [反馈与交流](/docs/feedback) 加群反馈并艾特 **@VincentZyu**。
:::

输入角色**原 ID（长UUID）**，查询藏宝阁衣柜。暂不支持短 ID。

<script setup>
import InventoryQuery from '../../components/InventoryQuery.vue'
</script>

<ClientOnly>
  <InventoryQuery />
</ClientOnly>
