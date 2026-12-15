<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { useSidebar } from 'vitepress/dist/client/theme-default/composables/sidebar.js'
import VPImage from 'vitepress/dist/client/theme-default/components/VPImage.vue'

const { site, theme } = useData()
const { hasSidebar } = useSidebar()
</script>

<template>
  <div class="VPNavBarTitle" :class="{ 'has-sidebar': hasSidebar }">
    <a
      class="logo-link"
      href="https://github.com/VincentZyuApps/wydashen-guangyi-query-vitepress-doc-page"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="GitHub 仓库主页"
      title="GitHub 仓库主页"
    >
      <VPImage v-if="theme.logo" class="logo" :image="theme.logo" />
    </a>
    <a class="title" :href="withBase('/')">
      <span v-if="theme.siteTitle" v-html="theme.siteTitle"></span>
      <span v-else-if="theme.siteTitle === undefined">{{ site.title }}</span>
    </a>
  </div>
</template>

<style scoped>
.VPNavBarTitle {
  display: flex;
  align-items: center;
  width: 100%;
  height: var(--vp-nav-height);
  border-bottom: 1px solid transparent;
}

.logo-link,
.title {
  display: flex;
  align-items: center;
  height: 100%;
  color: var(--vp-c-text-1);
  text-decoration: none;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

:deep(.logo) {
  height: 32px;
  width: 32px;
  flex-shrink: 0;
  object-fit: contain;
  margin-right: 8px;
}

@media (min-width: 960px) {
  .VPNavBarTitle.has-sidebar {
    border-bottom-color: var(--vp-c-divider);
  }
}
</style>
