---
title: 光翼查询
aside: false
outline: false
class: query-page
---

# 光翼查询

输入角色**短 ID**，查询光翼收集情况。支持国内直连与 CF 两条线路。

<script setup>
import GuangyiQuery from '../../components/GuangyiQuery.vue'
</script>

<ClientOnly>
  <GuangyiQuery />
</ClientOnly>

## 📝 使用说明

1. **输入角色短 ID**：填写 6~12 位数字角色短 ID（例如 `100000001`），按回车或点击 **查询** 即可获取光翼收集情况；短 ID 不是长 UUID。
2. **切换查询线路**：支持 **国内直连 / CF 线路** 即时切换，遇到超时或请求失败时可换线路重试。
3. **最近查询与缓存**：查询成功后会保存到浏览器本地 **最近查询**（最多 5 条），点击记录可查看缓存结果并按 **🔄 刷新** 重新请求，支持单条删除或清空。
4. **三种结果风格与导出**：结果卡片支持 **VitePress / LXGW / Apple** 三种风格即时切换并记住偏好，也可 **复制图片 / 下载图片** 便于分享。

::: tip 还没有角色短 ID？
可以参考 [获取游戏 ID 教程](/docs/tutorial) 在游戏内获取并复制角色短 ID（6~12 位数字）。
:::
