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

## 📝 使用说明

1. **输入角色原 ID（长 UUID）**：填写 36 位标准 UUID（例如 `123e4567-e89b-12d3-a456-426614174000`），按回车或点击 **查询** 即可查看藏宝阁衣柜；暂不支持短 ID。
2. **切换查询线路**：支持 **国内直连 / CF 线路** 即时切换；接口不稳定时可稍后重试或换线路。
3. **查看装扮详情**：结果卡片支持 **单击 / 长按 / 悬停** 三种详情触发方式，可按需开关查看单品信息。
4. **最近查询与缓存**：查询成功后会保存到浏览器本地 **最近查询**（最多 5 条），点击记录可查看缓存结果并按 **🔄 刷新** 重新请求，支持单条删除或清空。
5. **三种结果风格与导出**：结果卡片支持 **VitePress / LXGW / Apple** 三种风格即时切换并记住偏好，也可 **复制图片 / 下载图片** 便于分享。

::: tip 还没有角色原 ID？
可以参考 [获取游戏 ID 教程](/docs/tutorial) 获取角色原 ID（长 UUID）。
:::
