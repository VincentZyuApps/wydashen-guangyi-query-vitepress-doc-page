<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import HomeHeroLogo from './HomeHeroLogo.vue'
import SiteFooter from './SiteFooter.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #home-hero-image>
      <HomeHeroLogo />
    </template>
    <template #layout-bottom>
      <SiteFooter />
    </template>
  </Layout>
</template>
