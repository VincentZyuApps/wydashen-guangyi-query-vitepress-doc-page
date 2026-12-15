import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import 'lxgw-wenkai-webfont/style.css'
import '@luzixu/harmonyos-sans'
import './custom.css'
import './style-vitepress.css'
import './style-lxgw.css'
import './style-apple.css'
import './style-inventory.css'

export default {
  extends: DefaultTheme,
  Layout,
}
