<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import HomeHeroLogo from './HomeHeroLogo.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #home-hero-image>
      <HomeHeroLogo />
    </template>
  </Layout>
</template>
