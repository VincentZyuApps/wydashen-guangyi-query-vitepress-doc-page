<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useSidebar } from 'vitepress/dist/client/theme-default/composables/sidebar.js'

const { hasSidebar } = useSidebar()

const dateTimeFormatter = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})

function formatDateTime(value: string | Date) {
  const date = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return '未知'
  return dateTimeFormatter.format(date)
}

const currentTime = ref(formatDateTime(__BUILD_TIME__))
const lastCommitTime = __LAST_COMMIT_TIME__
  ? formatDateTime(__LAST_COMMIT_TIME__)
  : '未知'
const lastCommitSha = __LAST_COMMIT_SHA__

let timer: number | undefined

onMounted(() => {
  currentTime.value = formatDateTime(new Date())
  timer = window.setInterval(() => {
    currentTime.value = formatDateTime(new Date())
  }, 1000)
})

onBeforeUnmount(() => {
  if (timer !== undefined) window.clearInterval(timer)
})
</script>

<template>
  <footer class="site-footer" :class="{ 'has-sidebar': hasSidebar }">
    <div class="site-footer-inner">
      <span class="site-footer-item">当前时间：{{ currentTime }}（北京时间）</span>
      <span class="site-footer-dot" aria-hidden="true">·</span>
      <span class="site-footer-item">
        最近更新：{{ lastCommitTime }}<template v-if="lastCommitSha"> · {{ lastCommitSha }}</template>
      </span>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  position: relative;
  z-index: 1;
  border-top: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg);
  padding: 18px 24px;
  color: var(--vp-c-text-3);
  font-size: 12.5px;
  line-height: 1.7;
}

.site-footer-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 4px 8px;
  max-width: var(--vp-layout-max-width, 1440px);
  margin: 0 auto;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.site-footer-item {
  white-space: nowrap;
}

.site-footer-dot {
  color: var(--vp-c-divider);
  font-weight: 700;
}

@media (min-width: 960px) {
  .site-footer.has-sidebar {
    padding-left: calc(var(--vp-sidebar-width) + 24px);
  }
}

@media (min-width: 1440px) {
  .site-footer.has-sidebar {
    padding-left: calc((100vw - var(--vp-layout-max-width)) / 2 + var(--vp-sidebar-width));
    padding-right: calc((100vw - var(--vp-layout-max-width)) / 2);
  }
}

@media (max-width: 640px) {
  .site-footer {
    padding: 16px 16px;
  }

  .site-footer-inner {
    flex-direction: column;
    gap: 2px;
  }

  .site-footer-dot {
    display: none;
  }

  .site-footer-item {
    white-space: normal;
  }
}

@media (prefers-reduced-motion: reduce) {
  .site-footer {
    scroll-behavior: auto;
  }
}
</style>
