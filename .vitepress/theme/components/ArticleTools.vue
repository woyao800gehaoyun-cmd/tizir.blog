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

function toggleFaq(idx: number) {
  openFaq.value = openFaq.value === idx ? null : idx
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
  <div class="sa-progress" :style="{ width: `${progress}%` }" aria-hidden="true"></div>

  <div v-if="frontmatter.layout !== 'home'" class="sa-doc-meta-footer">
    <div class="dm-left">
      <span class="sa-tag">SIGNAL ARCHIVE EDITORIAL</span>
      <span v-if="frontmatter.category" class="sa-tag sa-tag-lime">{{ frontmatter.category }}</span>
      <span v-if="frontmatter.dateUpdated" class="dm-date">UPDATED: {{ frontmatter.dateUpdated }}</span>
    </div>
    <button type="button" class="dm-copy" @click="copyPageLink">
      {{ copied ? 'LINK COPIED ✓' : '复制本文链接' }}
    </button>
  </div>

  <!-- 暗色编辑部可折叠 FAQ（与 JSON-LD FAQPage 保持一致） -->
  <section
    v-if="frontmatter.layout !== 'home' && Array.isArray(frontmatter.faq) && frontmatter.faq.length > 0"
    class="sa-article-faq"
    aria-label="本文常见问题解答"
  >
    <div class="faq-head">
      <span class="sa-kicker">FAQ LEDGER</span>
      <h2>本文常见问题速查</h2>
    </div>
    <div class="faq-list">
      <div v-for="(item, idx) in frontmatter.faq" :key="idx" class="faq-row">
        <button
          type="button"
          class="faq-q"
          :aria-expanded="openFaq === idx"
          @click="toggleFaq(idx)"
        >
          <span class="faq-idx">Q{{ String(idx + 1).padStart(2, '0') }}</span>
          <span class="faq-text">{{ item.q }}</span>
          <span class="faq-sign">{{ openFaq === idx ? '−' : '+' }}</span>
        </button>
        <div v-show="openFaq === idx" class="faq-a">
          <p>{{ item.a }}</p>
        </div>
      </div>
    </div>
  </section>

  <button
    v-show="showTop"
    type="button"
    class="sa-top-btn"
    aria-label="返回页面顶部"
    @click="scrollToTop"
  >
    ↑ TOP
  </button>
</template>

<style scoped>
.sa-doc-meta-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  margin: 28px 0 20px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-strong);
}

.dm-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.dm-date {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--text-muted);
}

.dm-copy {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  padding: 6px 12px;
  background-color: var(--bg-panel);
  border: 1px solid var(--border-strong);
  color: var(--text-main);
  cursor: pointer;
}

.dm-copy:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.sa-article-faq {
  margin-top: 32px;
  border: 1px solid var(--border-strong);
  background-color: var(--bg-secondary);
}

.faq-head {
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--border-strong);
}

.faq-head h2 {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 1.2rem !important;
}

.faq-row {
  border-bottom: 1px solid var(--border);
}

.faq-row:last-child {
  border-bottom: none;
}

.faq-q {
  width: 100%;
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr) 24px;
  align-items: center;
  gap: 10px;
  text-align: left;
  padding: 15px 18px;
  background: transparent;
  border: none;
  color: var(--text-main);
  font-size: 14.5px;
  font-weight: 700;
  cursor: pointer;
}

.faq-q:hover {
  background-color: var(--bg-panel);
}

.faq-idx {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent-primary);
}

.faq-sign {
  font-family: var(--font-mono);
  font-size: 18px;
  color: var(--accent-primary);
  text-align: right;
}

.faq-a {
  padding: 0 18px 16px 68px;
}

.faq-a p {
  margin: 0 !important;
  font-size: 14px;
  line-height: 1.75;
  color: var(--text-secondary);
}

.sa-top-btn {
  position: fixed;
  right: 20px;
  bottom: 22px;
  z-index: 90;
  padding: 8px 13px;
  background-color: var(--bg-panel);
  border: 1px solid var(--accent-primary);
  color: var(--accent-primary);
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
}

.sa-top-btn:hover {
  background-color: var(--accent-primary);
  color: #101210;
}

@media (max-width: 600px) {
  .faq-a {
    padding: 0 16px 14px 16px;
  }
}
</style>
