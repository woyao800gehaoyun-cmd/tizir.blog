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
  <div class="pearl-progress-bar" :style="{ width: `${progress}%` }" aria-hidden="true"></div>

  <div v-if="frontmatter.layout !== 'home'" class="article-utility-bar">
    <div class="util-meta">
      <span v-if="frontmatter.dateUpdated" class="util-badge">
        最近更新：{{ frontmatter.dateUpdated }}
      </span>
      <span v-if="frontmatter.category" class="util-badge util-cat">
        {{ frontmatter.category }}
      </span>
    </div>
    <button type="button" class="util-copy-btn" @click="copyPageLink">
      {{ copied ? '已复制链接 ✓' : '复制本文链接' }}
    </button>
  </div>

  <!-- Collapsible FAQ block rendered when frontmatter.faq exists -->
  <section
    v-if="frontmatter.layout !== 'home' && Array.isArray(frontmatter.faq) && frontmatter.faq.length > 0"
    class="article-faq-box"
    aria-label="本文常见问题解答"
  >
    <h2 class="faq-box-title">常见问题速查（FAQ）</h2>
    <div class="faq-accordion">
      <div v-for="(item, idx) in frontmatter.faq" :key="idx" class="faq-row">
        <button
          type="button"
          class="faq-q"
          :aria-expanded="openFaq === idx"
          @click="toggleFaq(idx)"
        >
          <span>{{ item.q }}</span>
          <span class="faq-icon">{{ openFaq === idx ? '−' : '+' }}</span>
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
    class="back-to-top"
    aria-label="返回页面顶部"
    @click="scrollToTop"
  >
    ↑ 顶部
  </button>
</template>

<style scoped>
.article-utility-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  margin: 24px 0 18px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid var(--border-soft);
}

.util-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.util-badge {
  font-size: 12.5px;
  color: var(--text-secondary);
  background: #f5f7fc;
  padding: 4px 10px;
  border-radius: 999px;
}

.util-cat {
  background: var(--accent-lavender);
  color: #5b45a8;
  font-weight: 600;
}

.util-copy-btn {
  border: 1px solid var(--border-soft);
  background: #f8f9fc;
  color: var(--text-main);
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.util-copy-btn:hover {
  border-color: var(--accent-blue);
  background: #eef3fe;
}

.article-faq-box {
  margin-top: 32px;
  padding: 22px;
  border-radius: 18px;
  background: #ffffff;
  border: 1px solid var(--border-soft);
}

.faq-box-title {
  margin: 0 0 14px !important;
  padding: 0 !important;
  border: none !important;
  font-size: 1.2rem !important;
}

.faq-accordion {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.faq-row {
  border: 1px solid var(--border-soft);
  border-radius: 12px;
  overflow: hidden;
}

.faq-q {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  text-align: left;
  padding: 13px 16px;
  background: #fafbfe;
  border: none;
  font-size: 14.5px;
  font-weight: 700;
  color: var(--text-main);
  cursor: pointer;
}

.faq-icon {
  font-size: 18px;
  color: var(--accent-purple);
  flex-shrink: 0;
}

.faq-a {
  padding: 12px 16px 14px;
  background: #ffffff;
  border-top: 1px solid var(--border-soft);
}

.faq-a p {
  margin: 0 !important;
  font-size: 14px;
  line-height: 1.72;
  color: var(--text-secondary);
}

.back-to-top {
  position: fixed;
  right: 22px;
  bottom: 24px;
  z-index: 90;
  padding: 10px 15px;
  border-radius: 999px;
  border: 1px solid var(--border-soft);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(10px);
  color: var(--text-main);
  font-size: 13px;
  font-weight: 700;
  box-shadow: var(--pearl-shadow-md);
  cursor: pointer;
}

.back-to-top:hover {
  border-color: var(--accent-blue);
  color: #5a84e8;
}
</style>
