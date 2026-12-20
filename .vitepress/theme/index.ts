import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import Layout from './Layout.vue'
import HomePage from './components/HomePage.vue'
import BrandExplorer from './components/BrandExplorer.vue'
import BrandProfileView from './components/BrandProfileView.vue'
import RankingBoard from './components/RankingBoard.vue'
import './styles/blog-clean.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('HomePage', HomePage)
    app.component('BrandExplorer', BrandExplorer)
    app.component('BrandProfileView', BrandProfileView)
    app.component('RankingBoard', RankingBoard)
  }
} satisfies Theme
