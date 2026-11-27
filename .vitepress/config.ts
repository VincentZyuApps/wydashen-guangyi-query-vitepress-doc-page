import { defineConfig } from 'vitepress'

const base = '/wydashen-guangyi-query-vitepress-doc-page/'

// 构建戳（精确到分钟，北京时间）：20261127_1317
// 用于图标 URL 的 ?timestamp=，每次部署自动变化以绕过 CDN/CF 旧缓存
const buildStamp = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})
  .format(new Date())
  .replace(/[-:]/g, '')
  .replace(' ', '_')

export default defineConfig({
  srcDir: './pages',
  title: '网易大神光翼 / 藏宝阁',
  description: '光翼与藏宝阁衣柜在线查询、API 文档',
  lang: 'zh-CN',
  base,
  cleanUrls: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg` }],
  ],
  themeConfig: {
    logo: {
      light: '/logo-light.svg',
      dark: '/logo-dark.svg',
      alt: 'VitePress',
    },
    nav: [
      { text: '🪽 光翼查询', link: '/docs/guangyi' },
      { text: '👗 衣柜查询', link: '/docs/inventory' },
      { text: '🆔 获取国服玩家ID教程', link: '/docs/tutorial' },
      { text: '📖 API 文档', link: '/docs/api' },
      { text: '🤖 Koishi插件', link: '/docs/koishi-plugin' },
      {
        text: '🐙 GitHub',
        link: 'https://github.com/VincentZyuApps/wydashen-guangyi-query-vitepress-doc-page',
      },
      {
        text: '🔴 Gitee',
        link: 'https://gitee.com/vincent-zyu/wydashen-guangyi-query-vitepress-doc-page',
      },
    ],
    sidebar: {
      '/docs/': [
        {
          text: '🛠️ 在线查询工具',
          items: [
            { text: '🪽 光翼查询', link: '/docs/guangyi' },
            { text: '👗 衣柜查询', link: '/docs/inventory' },
            { text: '🆔 游戏 ID 获取教程', link: '/docs/tutorial' },
          ],
        },
        {
          text: '📚 开发与生态',
          items: [
            { text: '📖 API 接口文档', link: '/docs/api' },
            { text: '🤖 Koishi 插件手册', link: '/docs/koishi-plugin' },
          ],
        },
      ],
    },
    outline: { level: [2, 3], label: '本页目录' },
    search: { provider: 'local' },
  },
  vite: {
    define: {
      __BUILD_STAMP__: JSON.stringify(buildStamp),
    },
  },
})
