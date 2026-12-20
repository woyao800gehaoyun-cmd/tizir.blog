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
      <div class="blog-shell nf-box">
        <h1>404 · 页面不存在</h1>
        <p>你访问的页面可能已改地址或不存在，可以直接返回首页或用顶部搜索找对应文章。</p>
        <div class="nf-links">
          <a href="/">返回首页</a>
          <a href="/ranking/">看梯子排行榜</a>
          <a href="/clients/">看客户端教程</a>
        </div>
      </div>
    </template>
  </Layout>
</template>

<style scoped>
.nf-box {
  max-width: 560px;
  padding: 80px 20px;
  text-align: center;
}
.nf-box h1 {
  font-size: 1.6rem;
  margin-bottom: 10px;
}
.nf-box p {
  color: var(--ink-3);
  margin-bottom: 20px;
}
.nf-links {
  display: flex;
  justify-content: center;
  gap: 16px;
}
.nf-links a {
  color: var(--link);
  font-weight: 600;
  text-decoration: none;
}
</style>
