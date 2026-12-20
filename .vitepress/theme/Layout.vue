<script setup lang="ts">
import { computed } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { useData, useRoute } from 'vitepress'
import PagefindSearch from './components/PagefindSearch.vue'
import ArticleTools from './components/ArticleTools.vue'
import RouteDiagram from './components/RouteDiagram.vue'

const { Layout } = DefaultTheme
const { frontmatter, page } = useData()
const route = useRoute()

const sectionInfo = computed(() => {
  const p = route.path
  if (p.startsWith('/ranking')) return { code: 'SEC-01', name: '梯子排行榜' }
  if (p.startsWith('/brands')) return { code: 'SEC-02', name: '品牌研究档案' }
  if (p.startsWith('/reviews')) return { code: 'SEC-03', name: '深度测评' }
  if (p.startsWith('/comparison')) return { code: 'SEC-04', name: '方案横向对比' }
  if (p.startsWith('/routes')) return { code: 'SEC-05', name: '线路与 IP 研究' }
  if (p.startsWith('/protocols')) return { code: 'SEC-06', name: '代理协议档案' }
  if (p.startsWith('/clients')) return { code: 'SEC-07', name: '客户端研究' }
  if (p.startsWith('/guides')) return { code: 'SEC-08', name: '选购与使用指南' }
  if (p.startsWith('/knowledge')) return { code: 'SEC-09', name: '网络技术知识' }
  if (p.startsWith('/faq')) return { code: 'SEC-10', name: '高频问题与编辑部' }
  return { code: 'SEC-00', name: 'SIGNAL ARCHIVE' }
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

const docCode = computed(() => {
  const clean = (page.value.relativePath || '').replace(/\.md$/, '').replace(/[^a-zA-Z0-9]+/g, '-').toUpperCase()
  return clean ? `SA-${clean.slice(0, 22)}` : 'SA-DOC'
})
</script>

<template>
  <Layout>
    <template #nav-bar-content-before>
      <PagefindSearch />
    </template>

    <!-- 全站文章页顶部档案编号条 + 线路页自动附带拓扑示意图 -->
    <template #doc-before>
      <div v-if="frontmatter.layout !== 'home'" class="sa-doc-banner">
        <div class="db-row">
          <span class="db-code">{{ sectionInfo.code }} // {{ docCode }}</span>
          <span class="db-cat">{{ frontmatter.category || sectionInfo.name }}</span>
          <span v-if="frontmatter.dateUpdated" class="db-date">VERIFIED {{ frontmatter.dateUpdated }}</span>
        </div>
        <div v-if="routeDiagramTab" class="db-diagram-wrap">
          <RouteDiagram :initialTab="routeDiagramTab" />
        </div>
      </div>
    </template>

    <template #doc-after>
      <ArticleTools />
    </template>

    <template #not-found>
      <div class="sa-wrap sa-404">
        <div class="sa-404-box">
          <span class="sa-kicker">HTTP 404 // SIGNAL LOST</span>
          <h1>未检索到对应研究档案</h1>
          <p>
            你请求的页面路径可能已调整或不存在。请使用顶部 <code>⌘K</code> 搜索检索品牌、线路、协议或客户端教程，或返回首页继续浏览。
          </p>
          <div class="nf-actions">
            <a href="/" class="sa-btn sa-btn-primary">返回 SIGNAL ARCHIVE 首页</a>
            <a href="/ranking/" class="sa-btn sa-btn-ghost">查看 2026—2027 推荐总榜</a>
            <a href="/brands/" class="sa-btn sa-btn-ghost">浏览品牌数据库</a>
          </div>
        </div>
      </div>
    </template>
  </Layout>
</template>

<style scoped>
.sa-doc-banner {
  margin-bottom: 22px;
}

.db-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-strong);
  border-left: 2px solid var(--accent-primary);
  font-family: var(--font-mono);
  font-size: 11.5px;
}

.db-code {
  color: var(--accent-primary);
  font-weight: 700;
}

.db-cat {
  color: var(--text-main);
}

.db-date {
  margin-left: auto;
  color: var(--text-muted);
}

.db-diagram-wrap {
  margin-top: 16px;
}

.sa-404 {
  padding: 84px 16px;
}

.sa-404-box {
  max-width: 680px;
  margin: 0 auto;
  padding: 36px 28px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-strong);
}

.sa-404-box h1 {
  margin: 0 0 12px;
  font-size: 1.75rem;
  font-weight: 900;
  color: var(--text-main);
}

.sa-404-box p {
  margin: 0 0 24px;
  color: var(--text-secondary);
  line-height: 1.75;
}

.nf-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
</style>
