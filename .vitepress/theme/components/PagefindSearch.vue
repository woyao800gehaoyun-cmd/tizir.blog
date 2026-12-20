<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { allKeywords } from '@data/index'

interface SearchHit {
  url: string
  title: string
  excerpt: string
  category: string
}

const isOpen = ref(false)
const query = ref('')
const results = ref<SearchHit[]>([])
const loading = ref(false)
const searchEngineReady = ref(false)
const inputEl = ref<HTMLInputElement | null>(null)
let pagefindInstance: any = null

function inferCategory(url: string): string {
  if (url.startsWith('/ranking')) return '梯子排行榜'
  if (url.startsWith('/brands')) return '品牌数据库'
  if (url.startsWith('/reviews')) return '深度测评'
  if (url.startsWith('/comparison')) return '横向对比'
  if (url.startsWith('/routes')) return '线路与IP'
  if (url.startsWith('/protocols')) return '协议知识'
  if (url.startsWith('/clients')) return '客户端中心'
  if (url.startsWith('/guides')) return '使用教程'
  if (url.startsWith('/knowledge')) return '网络知识库'
  if (url.startsWith('/faq')) return '高频问题'
  return '全站内容'
}

async function ensurePagefind() {
  if (pagefindInstance || typeof window === 'undefined') return
  try {
    const pfUrl = '/pagefind/pagefind.js'
    const mod = await import(/* @vite-ignore */ pfUrl)
    await mod.options({ excerptLength: 28 })
    pagefindInstance = mod
    searchEngineReady.value = true
  } catch {
    searchEngineReady.value = false
  }
}

async function runSearch(term: string) {
  const q = term.trim()
  if (!q) {
    results.value = []
    return
  }
  loading.value = true
  try {
    await ensurePagefind()
    if (pagefindInstance) {
      const search = await pagefindInstance.search(q)
      const top = search.results.slice(0, 12)
      const loaded = await Promise.all(top.map((r: any) => r.data()))
      results.value = loaded.map((item: any) => {
        const cleanUrl = (item.url || '/').replace(/\.html$/, '').replace(/\/index$/, '/')
        return {
          url: cleanUrl,
          title: item.meta?.title || cleanUrl,
          excerpt: item.excerpt || '',
          category: inferCategory(cleanUrl)
        }
      })
    } else {
      // Dev fallback: match keyword database so search remains functional before build
      const lower = q.toLowerCase()
      const seen = new Set<string>()
      results.value = allKeywords
        .filter(
          (k) =>
            k.keyword.toLowerCase().includes(lower) ||
            k.category.toLowerCase().includes(lower) ||
            k.relatedKeywords.some((rk) => rk.toLowerCase().includes(lower))
        )
        .filter((k) => {
          if (seen.has(k.targetUrl)) return false
          seen.add(k.targetUrl)
          return true
        })
        .slice(0, 10)
        .map((k) => ({
          url: k.targetUrl,
          title: k.keyword,
          excerpt: `相关词：${k.relatedKeywords.join('、')}`,
          category: k.category
        }))
    }
  } finally {
    loading.value = false
  }
}

watch(query, (val) => {
  runSearch(val)
})

function openModal() {
  isOpen.value = true
  ensurePagefind()
  setTimeout(() => inputEl.value?.focus(), 40)
}

function closeModal() {
  isOpen.value = false
}

function onKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (isOpen.value) closeModal()
    else openModal()
  } else if (e.key === 'Escape' && isOpen.value) {
    closeModal()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div class="pf-search-trigger-wrap">
    <button
      type="button"
      class="pf-trigger-btn"
      aria-label="打开全站中文搜索"
      @click="openModal"
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <line x1="16.65" y1="16.65" x2="21" y2="21" />
      </svg>
      <span class="pf-trigger-text">搜索文章、品牌、客户端…</span>
      <kbd class="pf-kbd">Ctrl K</kbd>
    </button>

    <Teleport to="body">
      <div v-if="isOpen" class="pf-backdrop" role="dialog" aria-modal="true" aria-label="全站中文搜索" @click.self="closeModal">
        <div class="pf-modal">
          <div class="pf-input-row">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#72788d" stroke-width="2.2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.65" y1="16.65" x2="21" y2="21" />
            </svg>
            <input
              ref="inputEl"
              v-model="query"
              type="search"
              class="pf-input"
              placeholder="输入关键词：如 梯子推荐、Clash Verge Rev、IEPL、Hysteria2、小火箭…"
            />
            <button type="button" class="pf-close" @click="closeModal">关闭</button>
          </div>

          <div class="pf-body">
            <div v-if="!query.trim()" class="pf-suggestions">
              <p class="pf-hint">热门检索词（点击快速搜索）：</p>
              <div class="pf-chips">
                <button
                  v-for="tag in ['梯子推荐', 'Clash Verge Rev', 'IEPL', 'Hysteria2', '小火箭', '原生IP', 'Ubuntu', '月付与年付']"
                  :key="tag"
                  type="button"
                  class="pf-chip"
                  @click="query = tag"
                >
                  {{ tag }}
                </button>
              </div>
            </div>

            <div v-else-if="loading" class="pf-state">正在检索中文索引…</div>
            <div v-else-if="results.length === 0" class="pf-state">
              未找到与「{{ query }}」匹配的页面，建议尝试更简短的关键词（如 线路、协议、客户端名称）。
            </div>

            <ul v-else class="pf-results">
              <li v-for="hit in results" :key="hit.url" class="pf-hit">
                <a :href="hit.url" class="pf-hit-link" @click="closeModal">
                  <div class="pf-hit-top">
                    <span class="pf-hit-title">{{ hit.title }}</span>
                    <span class="pf-hit-cat">{{ hit.category }}</span>
                  </div>
                  <p class="pf-hit-excerpt" v-html="hit.excerpt"></p>
                  <span class="pf-hit-url">{{ hit.url }}</span>
                </a>
              </li>
            </ul>
          </div>

          <div class="pf-footer">
            <span>Pagefind 中文全文检索 · tizir.blog</span>
            <span>ESC 关闭</span>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.pf-search-trigger-wrap {
  display: inline-flex;
  align-items: center;
  margin-left: 12px;
}

.pf-trigger-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--border-soft);
  background: rgba(255, 255, 255, 0.9);
  color: var(--text-secondary);
  font-size: 13px;
  cursor: pointer;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, color 0.2s ease;
}

.pf-trigger-btn:hover {
  border-color: var(--accent-blue);
  color: var(--text-main);
  box-shadow: 0 4px 14px rgba(114, 156, 244, 0.16);
}

.pf-kbd {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 6px;
  background: #f2f4fa;
  border: 1px solid var(--border-soft);
  color: var(--text-secondary);
}

.pf-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9998;
  background: rgba(32, 36, 56, 0.36);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: clamp(24px, 8vh, 84px) 16px 24px;
}

.pf-modal {
  width: 100%;
  max-width: 680px;
  background: #ffffff;
  border: 1px solid var(--border-soft);
  border-radius: 22px;
  box-shadow: 0 28px 64px rgba(32, 36, 56, 0.2);
  overflow: hidden;
}

.pf-input-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--border-soft);
}

.pf-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  font-size: 15px;
  color: var(--text-main);
  background: transparent;
}

.pf-close {
  border: 1px solid var(--border-soft);
  background: #f6f7fb;
  color: var(--text-secondary);
  border-radius: 10px;
  padding: 5px 10px;
  font-size: 12px;
  cursor: pointer;
}

.pf-body {
  max-height: 62vh;
  overflow-y: auto;
  padding: 16px 18px;
}

.pf-hint {
  margin: 0 0 10px;
  font-size: 13px;
  color: var(--text-secondary);
}

.pf-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.pf-chip {
  border: 1px solid var(--border-soft);
  background: #f8f9fc;
  color: var(--text-main);
  border-radius: 999px;
  padding: 6px 12px;
  font-size: 13px;
  cursor: pointer;
}

.pf-chip:hover {
  border-color: var(--accent-blue);
  background: #eef3fe;
}

.pf-state {
  text-align: center;
  padding: 28px 12px;
  color: var(--text-secondary);
  font-size: 14px;
}

.pf-results {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pf-hit-link {
  display: block;
  padding: 12px 14px;
  border-radius: 14px;
  border: 1px solid var(--border-soft);
  text-decoration: none;
  transition: background 0.18s ease, border-color 0.18s ease;
}

.pf-hit-link:hover {
  background: #f7f9fe;
  border-color: var(--accent-blue);
}

.pf-hit-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.pf-hit-title {
  font-weight: 700;
  font-size: 14.5px;
  color: var(--text-main);
}

.pf-hit-cat {
  font-size: 11.5px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--accent-lavender);
  color: #5b45a8;
  white-space: nowrap;
}

.pf-hit-excerpt {
  margin: 6px 0 4px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--text-secondary);
}

.pf-hit-excerpt :deep(mark) {
  background: #e9e3fb;
  color: #202438;
  border-radius: 3px;
  padding: 0 2px;
}

.pf-hit-url {
  font-size: 11.5px;
  color: #729cf4;
}

.pf-footer {
  display: flex;
  justify-content: space-between;
  padding: 10px 18px;
  background: #f8f9fc;
  border-top: 1px solid var(--border-soft);
  font-size: 12px;
  color: var(--text-secondary);
}

@media (max-width: 1220px) {
  .pf-trigger-text,
  .pf-kbd {
    display: none;
  }
  .pf-trigger-btn {
    width: 36px;
    padding: 0;
    justify-content: center;
  }
}
</style>
