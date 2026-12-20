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
  return '全站档案'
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

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="sa-search-wrap">
    <button
      type="button"
      class="sa-search-trigger"
      aria-label="打开全站中文搜索"
      @click="openModal"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <line x1="16.65" y1="16.65" x2="21" y2="21" />
      </svg>
      <span class="st-text">搜索档案…</span>
      <kbd class="st-kbd">⌘K</kbd>
    </button>

    <Teleport to="body">
      <div v-if="isOpen" class="sa-modal-mask" role="dialog" aria-modal="true" aria-label="全站中文搜索" @click.self="closeModal">
        <div class="sa-modal-box">
          <div class="sm-input-row">
            <span class="sm-prompt">&gt;_</span>
            <input
              ref="inputEl"
              v-model="query"
              type="search"
              class="sm-input"
              placeholder="输入关键词：光年梯、极连云、IEPL、Clash Verge Rev、Hysteria2…"
            />
            <button type="button" class="sm-close" @click="closeModal">ESC</button>
          </div>

          <div class="sm-body">
            <div v-if="!query.trim()" class="sm-empty">
              <p class="sm-hint">QUICK INDEX // 点击高频词检索</p>
              <div class="sm-chips">
                <button
                  v-for="tag in ['梯子推荐', '光年梯', '极连云', 'Clash Verge Rev', 'IEPL', 'Hysteria2', '小火箭', '原生IP']"
                  :key="tag"
                  type="button"
                  class="sm-chip"
                  @click="query = tag"
                >
                  {{ tag }}
                </button>
              </div>
            </div>

            <div v-else-if="loading" class="sm-state">QUERYING ZH-CN INDEX…</div>
            <div v-else-if="results.length === 0" class="sm-state">
              NO MATCH FOR「{{ query }}」— 请尝试更简短的品牌名、线路名或协议名。
            </div>

            <ul v-else class="sm-list">
              <li v-for="hit in results" :key="hit.url">
                <a :href="hit.url" class="sm-hit" @click="closeModal">
                  <div class="sm-hit-top">
                    <strong>{{ hit.title }}</strong>
                    <span class="sa-tag sa-tag-lime">{{ hit.category }}</span>
                  </div>
                  <p class="sm-excerpt" v-html="hit.excerpt"></p>
                  <span class="sm-url">{{ hit.url }}</span>
                </a>
              </li>
            </ul>
          </div>

          <div class="sm-foot">
            <span>SIGNAL ARCHIVE · PAGEFIND ZH-CN</span>
            <span>ESC CLOSE</span>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.sa-search-wrap {
  display: inline-flex;
  align-items: center;
  margin-left: 12px;
}

.sa-search-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 10px;
  background-color: var(--bg-panel);
  border: 1px solid var(--border-strong);
  border-radius: 2px;
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 12px;
  cursor: pointer;
}

.sa-search-trigger:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.st-kbd {
  font-size: 10.5px;
  padding: 1px 5px;
  background-color: var(--bg-main);
  border: 1px solid var(--border);
  color: var(--text-muted);
}

.sa-modal-mask {
  position: fixed;
  inset: 0;
  z-index: 9998;
  background: rgba(8, 10, 8, 0.78);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: clamp(24px, 9vh, 84px) 16px 24px;
}

.sa-modal-box {
  width: 100%;
  max-width: 700px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-strong);
  box-shadow: 0 28px 64px rgba(0, 0, 0, 0.7);
}

.sm-input-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  background-color: var(--bg-main);
  border-bottom: 1px solid var(--border-strong);
}

.sm-prompt {
  font-family: var(--font-mono);
  font-weight: 800;
  color: var(--accent-primary);
}

.sm-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-main);
  font-size: 14.5px;
}

.sm-close {
  font-family: var(--font-mono);
  font-size: 11px;
  padding: 4px 8px;
  background-color: var(--bg-panel);
  border: 1px solid var(--border-strong);
  color: var(--text-secondary);
  cursor: pointer;
}

.sm-body {
  max-height: 60vh;
  overflow-y: auto;
  padding: 16px;
}

.sm-hint {
  margin: 0 0 10px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--text-muted);
}

.sm-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.sm-chip {
  padding: 5px 11px;
  background-color: var(--bg-panel);
  border: 1px solid var(--border-strong);
  color: var(--text-main);
  font-size: 12.5px;
  cursor: pointer;
}

.sm-chip:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.sm-state {
  text-align: center;
  padding: 28px 12px;
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--text-muted);
}

.sm-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sm-hit {
  display: block;
  padding: 12px 14px;
  background-color: var(--bg-main);
  border: 1px solid var(--border);
  text-decoration: none;
}

.sm-hit:hover {
  border-color: var(--accent-primary);
  background-color: var(--bg-panel);
}

.sm-hit-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.sm-hit-top strong {
  font-size: 14px;
  color: var(--text-main);
}

.sm-excerpt {
  margin: 6px 0 4px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--text-secondary);
}

.sm-excerpt :deep(mark) {
  background-color: rgba(199, 243, 107, 0.22);
  color: var(--accent-primary);
  padding: 0 2px;
}

.sm-url {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
}

.sm-foot {
  display: flex;
  justify-content: space-between;
  padding: 9px 16px;
  background-color: var(--bg-main);
  border-top: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
}

@media (max-width: 1180px) {
  .st-text,
  .st-kbd {
    display: none;
  }
  .sa-search-trigger {
    width: 34px;
    padding: 0;
    justify-content: center;
  }
}
</style>
