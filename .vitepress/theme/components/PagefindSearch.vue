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
  if (url.startsWith('/ranking')) return '排行榜'
  if (url.startsWith('/brands')) return '品牌'
  if (url.startsWith('/reviews')) return '测评'
  if (url.startsWith('/comparison')) return '对比'
  if (url.startsWith('/routes')) return '线路'
  if (url.startsWith('/protocols')) return '协议'
  if (url.startsWith('/clients')) return '客户端'
  if (url.startsWith('/guides')) return '指南'
  if (url.startsWith('/knowledge')) return '知识库'
  if (url.startsWith('/faq')) return 'FAQ'
  return '文章'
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
          excerpt: `相关：${k.relatedKeywords.join('、')}`,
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
  <div class="cs-wrap">
    <button type="button" class="cs-btn" aria-label="打开全站中文搜索" @click="openModal">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <line x1="16.65" y1="16.65" x2="21" y2="21" />
      </svg>
      <span class="cs-text">搜索文章…</span>
      <kbd class="cs-kbd">⌘K</kbd>
    </button>

    <Teleport to="body">
      <div v-if="isOpen" class="cs-mask" role="dialog" aria-modal="true" aria-label="站内搜索" @click.self="closeModal">
        <div class="cs-modal">
          <div class="cs-input-row">
            <input
              ref="inputEl"
              v-model="query"
              type="search"
              class="cs-input"
              placeholder="搜光年梯、极连云、Clash Verge Rev、IEPL、小火箭…"
            />
            <button type="button" class="cs-close" @click="closeModal">关闭</button>
          </div>

          <div class="cs-body">
            <div v-if="!query.trim()" class="cs-empty">
              <div class="cs-chips">
                <button
                  v-for="tag in ['光年梯', '极连云', 'Clash Verge Rev', 'IEPL', 'Hysteria2', '小火箭', '原生IP']"
                  :key="tag"
                  type="button"
                  class="cs-chip"
                  @click="query = tag"
                >
                  {{ tag }}
                </button>
              </div>
            </div>
            <div v-else-if="loading" class="cs-state">搜索中…</div>
            <div v-else-if="results.length === 0" class="cs-state">没搜到「{{ query }}」相关文章。</div>
            <ul v-else class="cs-list">
              <li v-for="hit in results" :key="hit.url">
                <a :href="hit.url" class="cs-hit" @click="closeModal">
                  <div class="cs-hit-top">
                    <strong>{{ hit.title }}</strong>
                    <span class="cs-cat">{{ hit.category }}</span>
                  </div>
                  <p class="cs-excerpt" v-html="hit.excerpt"></p>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.cs-wrap {
  display: inline-flex;
  align-items: center;
  margin-left: 12px;
}

.cs-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 32px;
  padding: 0 10px;
  border-radius: 5px;
  border: 1px solid var(--line);
  background-color: var(--bg-muted);
  color: var(--ink-3);
  font-size: 13px;
  cursor: pointer;
}

.cs-btn:hover {
  border-color: var(--line-strong);
  color: var(--ink-1);
}

.cs-kbd {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--ink-4);
}

.cs-mask {
  position: fixed;
  inset: 0;
  z-index: 9998;
  background: rgba(17, 24, 39, 0.45);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 72px 16px 24px;
}

.cs-modal {
  width: 100%;
  max-width: 620px;
  background-color: #ffffff;
  border: 1px solid var(--line);
  border-radius: 8px;
  box-shadow: 0 20px 45px rgba(0, 0, 0, 0.16);
  overflow: hidden;
}

.cs-input-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--line);
}

.cs-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 15px;
  color: var(--ink-1);
}

.cs-close {
  border: 1px solid var(--line);
  background: var(--bg-muted);
  color: var(--ink-2);
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
}

.cs-body {
  max-height: 60vh;
  overflow-y: auto;
  padding: 14px;
}

.cs-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cs-chip {
  padding: 5px 11px;
  border-radius: 4px;
  border: 1px solid var(--line);
  background-color: var(--bg-muted);
  color: var(--ink-2);
  font-size: 13px;
  cursor: pointer;
}

.cs-chip:hover {
  border-color: var(--link);
  color: var(--link);
}

.cs-state {
  text-align: center;
  padding: 24px 0;
  color: var(--ink-3);
  font-size: 14px;
}

.cs-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.cs-hit {
  display: block;
  padding: 10px 12px;
  border-radius: 5px;
  text-decoration: none;
}

.cs-hit:hover {
  background-color: var(--bg-muted);
}

.cs-hit-top {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.cs-hit-top strong {
  font-size: 14px;
  color: var(--ink-1);
}

.cs-cat {
  font-size: 12px;
  color: var(--ink-3);
  white-space: nowrap;
}

.cs-excerpt {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--ink-3);
  line-height: 1.5;
}

.cs-excerpt :deep(mark) {
  background-color: #dbeafe;
  color: var(--ink-1);
}

@media (max-width: 1180px) {
  .cs-text,
  .cs-kbd {
    display: none;
  }
}
</style>
