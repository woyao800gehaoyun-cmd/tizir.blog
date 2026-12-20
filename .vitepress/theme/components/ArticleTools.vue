<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useData } from 'vitepress'

const { frontmatter } = useData()
const progress = ref(0)
const showTop = ref(false)
const copied = ref(false)
const openFaq = ref<number | null>(0)

function updateScroll() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  progress.value = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0
  showTop.value = scrollTop > 360
}

async function copyPageLink() {
  try {
    await navigator.clipboard.writeText(window.location.href)
    copied.value = true
    setTimeout(() => (copied.value = false), 2200)
  } catch {
    copied.value = false
  }
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  window.addEventListener('scroll', updateScroll, { passive: true })
  updateScroll()
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateScroll)
})
</script>

<template>
  <div class="mp-progress" :style="{ width: `${progress}%` }" aria-hidden="true"></div>

  <div v-if="frontmatter.layout !== 'home'" class="mp-doc-bar">
    <div class="db-tags">
      <span v-if="frontmatter.category" class="mp-badge mp-badge-vermilion">{{ frontmatter.category }}</span>
      <span v-if="frontmatter.dateUpdated" class="db-date">最近修订：{{ frontmatter.dateUpdated }}</span>
    </div>
    <button type="button" class="db-copy" @click="copyPageLink">
      {{ copied ? '已复制本文链接 ✓' : '复制本文链接' }}
    </button>
  </div>

  <section
    v-if="frontmatter.layout !== 'home' && Array.isArray(frontmatter.faq) && frontmatter.faq.length > 0"
    class="mp-doc-faq"
    aria-label="本文常见问题解答"
  >
    <div class="df-head">
      <span class="mp-eyebrow">读者答疑</span>
      <h2>本文常见问题速查</h2>
    </div>
    <div class="df-list">
      <div v-for="(item, idx) in frontmatter.faq" :key="idx" class="df-row">
        <button
          type="button"
          class="df-q"
          :aria-expanded="openFaq === idx"
          @click="openFaq = openFaq === idx ? null : idx"
        >
          <span class="df-num">0{{ idx + 1 }}</span>
          <span class="df-text">{{ item.q }}</span>
          <span class="df-sign">{{ openFaq === idx ? '−' : '+' }}</span>
        </button>
        <div v-show="openFaq === idx" class="df-a">
          <p>{{ item.a }}</p>
        </div>
      </div>
    </div>
  </section>

  <button
    v-show="showTop"
    type="button"
    class="mp-top-btn"
    aria-label="返回页面顶部"
    @click="scrollToTop"
  >
    ↑ 顶部
  </button>
</template>

<style scoped>
.mp-doc-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px;
  margin: 28px 0 20px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-strong);
}

.db-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.db-date {
  font-size: 12.5px;
  color: var(--text-muted);
}

.db-copy {
  padding: 6px 13px;
  border-radius: 3px;
  border: 1px solid var(--border-ink);
  background-color: transparent;
  color: var(--text-main);
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
}

.db-copy:hover {
  background-color: var(--bg-ink);
  color: #fffdf9;
}

.mp-doc-faq {
  margin-top: 32px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-top: 3px solid var(--border-ink);
}

.df-head {
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--border);
}

.df-head h2 {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 1.25rem !important;
}

.df-row {
  border-bottom: 1px solid var(--border);
}

.df-row:last-child {
  border-bottom: none;
}

.df-q {
  width: 100%;
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr) 24px;
  align-items: center;
  gap: 10px;
  text-align: left;
  padding: 15px 18px;
  background: transparent;
  border: none;
  font-size: 15px;
  font-weight: 700;
  color: var(--text-main);
  cursor: pointer;
}

.df-num,
.df-sign {
  font-family: var(--font-mono);
  color: var(--accent-vermilion);
  font-weight: 800;
}

.df-sign {
  text-align: right;
  font-size: 18px;
}

.df-a {
  padding: 0 20px 16px 62px;
}

.df-a p {
  margin: 0 !important;
  font-size: 14px;
  line-height: 1.75;
  color: var(--text-secondary);
}

.mp-top-btn {
  position: fixed;
  right: 20px;
  bottom: 22px;
  z-index: 90;
  padding: 8px 14px;
  background-color: var(--bg-ink);
  color: #fffdf9;
  border: none;
  border-radius: 3px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
}

.mp-top-btn:hover {
  background-color: var(--accent-vermilion);
}

@media (max-width: 600px) {
  .df-a {
    padding: 0 16px 14px 16px;
  }
}
</style>
