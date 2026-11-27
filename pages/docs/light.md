---
title: 光翼查询（页面跳转中）
aside: false
outline: false
---

# 正在跳转到光翼查询...

页面已更名为**光翼查询**。如果没有自动跳转，请点击 [前往光翼查询](/docs/guangyi)。

<script setup>
import { onMounted } from 'vue'

onMounted(() => {
  if (typeof window !== 'undefined') {
    const target = window.location.pathname.replace(/\/docs\/light(\.html)?/, '/docs/guangyi$1')
    window.location.replace(target)
  }
})
</script>
