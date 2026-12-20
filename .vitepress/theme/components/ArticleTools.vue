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
    setTimeout(() => (copied.value = false), 2000)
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
  <div class="blog-progress" :style="{ width: `${progress}%` }" aria-hidden="true"></div>

  <div v-if="frontmatter.layout !== 'home'" class="clean-doc-meta">
    <span>{{ frontmatter.dateUpdated ? `更新于 ${frontmatter.dateUpdated}` : '' }}</span>
    <button type="button" class="cdm-btn" @click="copyPageLink">
      {{ copied ? '已复制链接' : '复制本文链接' }}
    </button>
  </div>

  <section
    v-if="frontmatter.layout !== 'home' && Array.isArray(frontmatter.faq) && frontmatter.faq.length > 0"
    class="clean-doc-faq"
    aria-label="常见问题"
  >
    <h2>常见问题</h2>
    <div v-for="(item, idx) in frontmatter.faq" :key="idx" class="cdf-row">
      <button
        type="button"
        class="cdf-q"
        :aria-expanded="openFaq === idx"
        @click="openFaq = openFaq === idx ? null : idx"
      >
        <span>{{ item.q }}</span>
        <span class="cdf-sign">{{ openFaq === idx ? '−' : '+' }}</span>
      </button>
      <div v-show="openFaq === idx" class="cdf-a">
        <p>{{ item.a }}</p>
      </div>
    </div>
  </section>

  <button v-show="showTop" type="button" class="clean-top" aria-label="返回顶部" @click="scrollToTop">
    顶部
  </button>
</template>

<style scoped>
.clean-doc-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 24px 0 16px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
  font-size: 13px;
  color: var(--ink-3);
}

.cdm-btn {
  border: 1px solid var(--line);
  background: var(--bg-muted);
  color: var(--ink-2);
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12.5px;
  cursor: pointer;
}

.clean-doc-faq {
  margin-top: 28px;
}

.clean-doc-faq h2 {
  font-size: 1.2rem !important;
  margin-bottom: 10px !important;
}

.cdf-row {
  border-bottom: 1px solid var(--line);
}

.cdf-q {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  text-align: left;
  padding: 13px 0;
  border: none;
  background: transparent;
  font-size: 15px;
  font-weight: 600;
  color: var(--ink-1);
  cursor: pointer;
}

.cdf-sign {
  color: var(--ink-3);
  font-size: 18px;
}

.cdf-a {
  padding-bottom: 14px;
}

.cdf-a p {
  margin: 0 !important;
  font-size: 14px;
  color: var(--ink-2);
  line-height: 1.75;
}

.clean-top {
  position: fixed;
  right: 20px;
  bottom: 22px;
  z-index: 90;
  padding: 7px 12px;
  border-radius: 5px;
  border: 1px solid var(--line-strong);
  background-color: #ffffff;
  color: var(--ink-2);
  font-size: 12.5px;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}
</style>
