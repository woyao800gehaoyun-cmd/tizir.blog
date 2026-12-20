<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import PagefindSearch from './components/PagefindSearch.vue'
import ArticleTools from './components/ArticleTools.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #nav-bar-content-before>
      <PagefindSearch />
    </template>

    <template #doc-after>
      <ArticleTools />
    </template>

    <template #not-found>
      <div class="pearl-container not-found-wrap">
        <div class="pearl-glass not-found-card">
          <span class="pearl-eyebrow">404 · 页面未找到</span>
          <h1>你访问的页面可能已移动或尚未创建</h1>
          <p>
            请使用顶部中文全文搜索查找梯子推荐、品牌档案、线路协议或客户端教程，或直接返回首页继续浏览。
          </p>
          <div class="nf-actions">
            <a href="/" class="pearl-btn pearl-btn-primary">返回 tizir.blog 首页</a>
            <a href="/ranking/" class="pearl-btn pearl-btn-soft">查看 2026—2027 排行榜</a>
            <a href="/clients/" class="pearl-btn pearl-btn-soft">前往客户端中心</a>
          </div>
        </div>
      </div>
    </template>
  </Layout>
</template>

<style scoped>
.not-found-wrap {
  padding: 72px 16px 96px;
}
.not-found-card {
  max-width: 680px;
  margin: 0 auto;
  padding: 40px 32px;
  text-align: center;
}
.not-found-card h1 {
  margin: 0 0 12px;
  font-size: 1.7rem;
  color: var(--text-main);
}
.not-found-card p {
  margin: 0 0 24px;
  color: var(--text-secondary);
  line-height: 1.7;
}
.nf-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}
</style>
