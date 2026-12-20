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
const inputEl = ref<HTMLInputElement | null>(null)
let pagefindInstance: any = null

function inferCategory(url: string): string {
  if (url.startsWith('/ranking')) return '梯子排行榜'
  if (url.startsWith('/brands')) return '品牌档案'
  if (url.startsWith('/reviews')) return '深度测评'
  if (url.startsWith('/comparison')) return '方案对比'
  if (url.startsWith('/routes')) return '线路研究'
  if (url.startsWith('/protocols')) return '协议档案'
  if (url.startsWith('/clients')) return '客户端'
  if (url.startsWith('/guides')) return '使用指南'
  if (url.startsWith('/knowledge')) return '技术知识'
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
  } catch {
    pagefindInstance = null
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

watch(query, (val) => runSearch(val))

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

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="mp-search-wrap">
    <button
      type="button"
      class="mp-search-btn"
      aria-label="打开全站中文搜索"
      @click="openModal"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <line x1="16.65" y1="16.65" x2="21" y2="21" />
      </svg>
      <span class="ms-text">搜索全文…</span>
      <kbd class="ms-kbd">⌘K</kbd>
    </button>

    <Teleport to="body">
      <div v-if="isOpen" class="mp-modal-mask" role="dialog" aria-modal="true" aria-label="全站中文搜索" @click.self="closeModal">
        <div class="mp-modal-box">
          <div class="mm-top">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#c8432b" stroke-width="2.4" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.65" y1="16.65" x2="21" y2="21" />
            </svg>
            <input
              ref="inputEl"
              v-model="query"
              type="search"
              class="mm-input"
              placeholder="输入关键词：光年梯、极连云、Clash Verge Rev、IEPL、小火箭…"
            />
            <button type="button" class="mm-close" @click="closeModal">关闭</button>
          </div>

          <div class="mm-body">
            <div v-if="!query.trim()" class="mm-empty">
              <p class="mm-hint">常用检索词（点击快速检索）：</p>
              <div class="mm-chips">
                <button
                  v-for="tag in ['光年梯', '极连云', '梯子推荐', 'Clash Verge Rev', 'IEPL', 'Hysteria2', '小火箭', '原生IP']"
                  :key="tag"
                  type="button"
                  class="mm-chip"
                  @click="query = tag"
                >
                  {{ tag }}
                </button>
              </div>
            </div>

            <div v-else-if="loading" class="mm-state">正在检索中文索引…</div>
            <div v-else-if="results.length === 0" class="mm-state">
              未找到与「{{ query }}」匹配的文章，请尝试更简短的品牌名、线路名或客户端名。
            </div>

            <ul v-else class="mm-list">
              <li v-for="hit in results" :key="hit.url">
                <a :href="hit.url" class="mm-hit" @click="closeModal">
                  <div class="mm-hit-top">
                    <strong>{{ hit.title }}</strong>
                    <span class="mp-badge mp-badge-teal">{{ hit.category }}</span>
                  </div>
                  <p class="mm-excerpt" v-html="hit.excerpt"></p>
                  <span class="mm-url">{{ hit.url }}</span>
                </a>
              </li>
            </ul>
          </div>

          <div class="mm-foot">
            <span>tizir.blog · Pagefind 中文全文检索</span>
            <span>ESC 关闭</span>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.mp-search-wrap {
  display: inline-flex;
  align-items: center;
  margin-left: 12px;
}

.mp-search-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  padding: 0 11px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.mp-search-btn:hover {
  border-color: var(--accent-vermilion);
  color: var(--accent-vermilion);
}

.ms-kbd {
  font-family: var(--font-mono);
  font-size: 10.5px;
  padding: 1px 5px;
  background-color: var(--bg-subtle);
  border: 1px solid var(--border-strong);
  border-radius: 3px;
}

.mp-modal-mask {
  position: fixed;
  inset: 0;
  z-index: 9998;
  background: rgba(24, 23, 21, 0.56);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: clamp(24px, 9vh, 84px) 16px 24px;
}

.mp-modal-box {
  width: 100%;
  max-width: 680px;
  background-color: var(--bg-surface);
  border: 2px solid var(--border-ink);
  border-radius: 4px;
  box-shadow: 0 24px 60px rgba(24, 23, 21, 0.28);
  overflow: hidden;
}

.mm-top {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  background-color: var(--bg-main);
  border-bottom: 1px solid var(--border-strong);
}

.mm-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-main);
  font-size: 15px;
}

.mm-close {
  border: 1px solid var(--border-strong);
  background-color: var(--bg-surface);
  color: var(--text-secondary);
  padding: 5px 10px;
  font-size: 12px;
  font-weight: 700;
  border-radius: 3px;
  cursor: pointer;
}

.mm-body {
  max-height: 60vh;
  overflow-y: auto;
  padding: 16px;
}

.mm-hint {
  margin: 0 0 10px;
  font-size: 13px;
  color: var(--text-secondary);
}

.mm-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.mm-chip {
  padding: 6px 12px;
  background-color: var(--bg-main);
  border: 1px solid var(--border-strong);
  border-radius: 3px;
  color: var(--text-main);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.mm-chip:hover {
  border-color: var(--accent-vermilion);
  color: var(--accent-vermilion);
}

.mm-state {
  text-align: center;
  padding: 28px 12px;
  font-size: 14px;
  color: var(--text-secondary);
}

.mm-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mm-hit {
  display: block;
  padding: 12px 14px;
  background-color: var(--bg-main);
  border: 1px solid var(--border);
  text-decoration: none;
}

.mm-hit:hover {
  border-color: var(--accent-vermilion);
  background-color: var(--bg-surface);
}

.mm-hit-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.mm-hit-top strong {
  font-size: 14.5px;
  color: var(--text-main);
}

.mm-excerpt {
  margin: 6px 0 4px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--text-secondary);
}

.mm-excerpt :deep(mark) {
  background-color: rgba(200, 67, 43, 0.16);
  color: var(--accent-vermilion);
  padding: 0 2px;
}

.mm-url {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--accent-teal);
}

.mm-foot {
  display: flex;
  justify-content: space-between;
  padding: 9px 16px;
  background-color: var(--bg-subtle);
  border-top: 1px solid var(--border-strong);
  font-size: 12px;
  color: var(--text-secondary);
}

@media (max-width: 1180px) {
  .ms-text,
  .ms-kbd {
    display: none;
  }
  .mp-search-btn {
    width: 34px;
    padding: 0;
    justify-content: center;
  }
}
</style>
