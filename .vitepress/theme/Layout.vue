<script setup lang="ts">
import { computed } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { useData, useRoute } from 'vitepress'
import PagefindSearch from './components/PagefindSearch.vue'
import ArticleTools from './components/ArticleTools.vue'
import RouteDiagram from './components/RouteDiagram.vue'

const { Layout } = DefaultTheme
const { frontmatter } = useData()
const route = useRoute()

const sectionLabel = computed(() => {
  const p = route.path
  if (p.startsWith('/ranking')) return '梯子排行榜'
  if (p.startsWith('/brands')) return '品牌档案'
  if (p.startsWith('/reviews')) return '深度测评'
  if (p.startsWith('/comparison')) return '横向对比'
  if (p.startsWith('/routes')) return '线路与 IP 研究'
  if (p.startsWith('/protocols')) return '代理协议档案'
  if (p.startsWith('/clients')) return '客户端中心'
  if (p.startsWith('/guides')) return '使用指南'
  if (p.startsWith('/knowledge')) return '技术知识库'
  if (p.startsWith('/faq')) return '常见问题与编辑部'
  return 'TIZIR.BLOG'
})

const routeDiagramTab = computed<'transit' | 'bgp' | 'direct' | 'iepl' | 'iplc' | null>(() => {
  const p = route.path
  if (!p.startsWith('/routes')) return null
  if (p.includes('bgp')) return 'bgp'
  if (p.includes('direct') && !p.includes('transit')) return 'direct'
  if (p.includes('iplc') && !p.includes('iepl')) return 'iplc'
  if (p.includes('iepl')) return 'iepl'
  return 'transit'
})
</script>

<template>
  <Layout>
    <template #nav-bar-content-before>
      <PagefindSearch />
    </template>

    <template #doc-before>
      <div v-if="frontmatter.layout !== 'home'" class="mp-article-top">
        <div class="at-strip">
          <span class="at-sec">{{ frontmatter.category || sectionLabel }}</span>
          <span v-if="frontmatter.dateUpdated" class="at-date">编辑部核实更新：{{ frontmatter.dateUpdated }}</span>
        </div>
        <div v-if="routeDiagramTab" class="at-diagram">
          <RouteDiagram :initialTab="routeDiagramTab" />
        </div>
      </div>
    </template>

    <template #doc-after>
      <ArticleTools />
    </template>

    <template #not-found>
      <div class="mp-wrap mp-404">
        <div class="mp-404-card">
          <span class="mp-eyebrow">404 · 页面未找到</span>
          <h1>你访问的栏目或文章可能已迁移</h1>
          <p>请使用顶部搜索检索品牌名、线路或客户端教程，或返回刊物首页继续阅读。</p>
          <div class="nf-btns">
            <a href="/" class="mp-btn mp-btn-vermilion">返回首页</a>
            <a href="/ranking/" class="mp-btn mp-btn-outline">查看 2026—2027 总榜</a>
          </div>
        </div>
      </div>
    </template>
  </Layout>
</template>

<style scoped>
.mp-article-top {
  margin-bottom: 20px;
}

.at-strip {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 9px 0;
  border-top: 2px solid var(--border-ink);
  border-bottom: 1px solid var(--border-strong);
  font-size: 12.5px;
}

.at-sec {
  font-weight: 800;
  color: var(--accent-vermilion);
  letter-spacing: 0.04em;
}

.at-date {
  color: var(--text-muted);
}

.at-diagram {
  margin-top: 16px;
}

.mp-404 {
  padding: 80px 16px;
}

.mp-404-card {
  max-width: 640px;
  margin: 0 auto;
  padding: 36px 28px;
  background-color: var(--bg-surface);
  border: 2px solid var(--border-ink);
}

.mp-404-card h1 {
  font-family: var(--font-serif);
  margin: 0 0 12px;
  font-size: 1.75rem;
}

.mp-404-card p {
  margin: 0 0 22px;
  color: var(--text-secondary);
}

.nf-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
</style>
