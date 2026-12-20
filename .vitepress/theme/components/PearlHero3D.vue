<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { visibleBrands, allClients, allKeywords } from '@data/index'

const tiltX = ref(0)
const tiltY = ref(0)
const reducedMotion = ref(false)

function handlePointerMove(e: MouseEvent) {
  if (reducedMotion.value) return
  const { innerWidth, innerHeight } = window
  tiltX.value = ((e.clientX / innerWidth) - 0.5) * 14
  tiltY.value = ((e.clientY / innerHeight) - 0.5) * 14
}

onMounted(() => {
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reducedMotion.value) {
    window.addEventListener('mousemove', handlePointerMove, { passive: true })
  }
})

onUnmounted(() => {
  window.removeEventListener('mousemove', handlePointerMove)
})
</script>

<template>
  <section class="hero-stage" aria-labelledby="hero-main-heading">
    <!-- 3D Glass Network Space Backdrop -->
    <div class="hero-space" aria-hidden="true">
      <div class="hero-mesh-grid"></div>
      <div
        class="orb orb-primary"
        :style="{ transform: `translate3d(${tiltX * 0.9}px, ${tiltY * 0.9}px, 0)` }"
      >
        <div class="orb-inner-ring"></div>
      </div>
      <div
        class="orb orb-secondary"
        :style="{ transform: `translate3d(${-tiltX * 1.2}px, ${-tiltY * 1.1}px, 0)` }"
      ></div>
      <div
        class="orb orb-tertiary"
        :style="{ transform: `translate3d(${tiltX * 0.6}px, ${-tiltY * 0.7}px, 0)` }"
      ></div>

      <svg class="network-topology" viewBox="0 0 1200 620" fill="none" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="linkBluePurple" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#729cf4" stop-opacity="0.55" />
            <stop offset="100%" stop-color="#9981dd" stop-opacity="0.35" />
          </linearGradient>
        </defs>
        <g stroke="url(#linkBluePurple)" stroke-width="1.4">
          <line x1="760" y1="130" x2="980" y2="210" />
          <line x1="980" y1="210" x2="1080" y2="390" />
          <line x1="980" y1="210" x2="840" y2="380" />
          <line x1="840" y1="380" x2="1080" y2="390" />
          <line x1="760" y1="130" x2="840" y2="380" />
          <line x1="650" y1="290" x2="760" y2="130" />
          <line x1="650" y1="290" x2="840" y2="380" />
        </g>
        <g>
          <circle cx="760" cy="130" r="6" fill="#729cf4" />
          <circle cx="980" cy="210" r="8" fill="#9981dd" />
          <circle cx="1080" cy="390" r="6" fill="#729cf4" />
          <circle cx="840" cy="380" r="7" fill="#ffffff" stroke="#729cf4" stroke-width="2.5" />
          <circle cx="650" cy="290" r="5" fill="#9981dd" />
        </g>
      </svg>
    </div>

    <div class="pearl-container hero-inner">
      <div class="hero-copy">
        <span class="pearl-eyebrow hero-fade-0">
          <span class="pulse-dot"></span>
          PEARL EDITORIAL · 2026—2027 旗舰网络技术编辑部
        </span>

        <h1 id="hero-main-heading" class="hero-h1">
          <span class="h1-line line-1">2026—2027梯子推荐排行榜</span>
        </h1>

        <p class="hero-subtitle">
          从线路类型、套餐价格、客户端兼容到品牌特点，帮助你了解不同梯子服务，找到适合自己的选择。
        </p>

        <div class="hero-actions">
          <a href="#ranking-board" class="pearl-btn pearl-btn-primary">查看梯子排行榜</a>
          <a href="#brand-database" class="pearl-btn pearl-btn-soft">浏览品牌数据库</a>
          <a href="/clients/" class="pearl-btn pearl-btn-soft">查看客户端教程</a>
        </div>

        <div class="hero-metrics">
          <div class="metric-chip">
            <strong>{{ visibleBrands.length }}</strong>
            <span>初始动态品牌档案（可扩展）</span>
          </div>
          <div class="metric-chip">
            <strong>{{ allClients.length }}</strong>
            <span>全平台客户端与停更标注</span>
          </div>
          <div class="metric-chip">
            <strong>{{ allKeywords.length }}+</strong>
            <span>主题关键词结构化归属</span>
          </div>
        </div>
      </div>

      <aside class="hero-glass-panel pearl-glass" aria-label="编辑部核查准则摘要">
        <div class="panel-header">
          <span class="panel-badge">Pearl Editorial 核查标准</span>
          <span class="panel-date">更新：2026-12-20</span>
        </div>
        <ul class="panel-list">
          <li>
            <strong>线路与协议透明</strong>
            <span>系统拆解中转、BGP、直连、IEPL/IPLC 架构与 VLESS/Trojan/Hysteria2/TUIC 协议差异。</span>
          </li>
          <li>
            <strong>绝不虚构实测与价格</strong>
            <span>未核实品牌一律标注待补充档案，不猜测节点数量、优惠码与未经验证的注册入口。</span>
          </li>
          <li>
            <strong>全平台客户端实操</strong>
            <span>覆盖 Windows、macOS、Android、iOS、Linux 主流活跃客户端，并明确标注已停更软件。</span>
          </li>
        </ul>
        <div class="panel-footer">
          <a href="/faq/editorial-policy">阅读完整编辑原则 →</a>
        </div>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.hero-stage {
  position: relative;
  overflow: hidden;
  padding: clamp(56px, 8vw, 104px) 0 clamp(52px, 7vw, 88px);
  background: radial-gradient(circle at 18% 12%, rgba(233, 227, 251, 0.72) 0%, rgba(248, 249, 252, 0) 48%),
    radial-gradient(circle at 86% 24%, rgba(114, 156, 244, 0.24) 0%, rgba(248, 249, 252, 0) 52%),
    linear-gradient(180deg, #f8f9fc 0%, #f1f4fb 100%);
  border-bottom: 1px solid var(--border-soft);
}

.hero-space {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.hero-mesh-grid {
  position: absolute;
  inset: 0;
  background-image: linear-gradient(rgba(114, 156, 244, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(153, 129, 221, 0.06) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: radial-gradient(circle at 65% 35%, black 15%, transparent 72%);
}

.network-topology {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.72;
}

.orb {
  position: absolute;
  border-radius: 50%;
  transition: transform 0.35s ease-out;
  will-change: transform;
}

.orb-primary {
  width: 340px;
  height: 340px;
  right: 8%;
  top: 6%;
  background: radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.96) 0%, rgba(233, 227, 251, 0.65) 40%, rgba(114, 156, 244, 0.26) 75%, rgba(153, 129, 221, 0.14) 100%);
  border: 1.5px solid rgba(255, 255, 255, 0.9);
  box-shadow: inset -18px -22px 42px rgba(153, 129, 221, 0.24), 0 28px 64px rgba(114, 156, 244, 0.18);
  animation: pearlFloat 10s ease-in-out infinite;
}

.orb-inner-ring {
  position: absolute;
  inset: 28px;
  border-radius: 50%;
  border: 1px dashed rgba(114, 156, 244, 0.32);
}

.orb-secondary {
  width: 170px;
  height: 170px;
  right: 26%;
  bottom: 8%;
  background: radial-gradient(circle at 35% 30%, rgba(255, 255, 255, 0.95) 0%, rgba(153, 129, 221, 0.34) 65%, rgba(114, 156, 244, 0.14) 100%);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 18px 40px rgba(153, 129, 221, 0.18);
  animation: pearlFloat 13s ease-in-out infinite reverse;
}

.orb-tertiary {
  width: 110px;
  height: 110px;
  left: 4%;
  bottom: 14%;
  background: radial-gradient(circle at 35% 30%, rgba(255, 255, 255, 0.92), rgba(114, 156, 244, 0.26));
  border: 1px solid rgba(255, 255, 255, 0.8);
  opacity: 0.7;
}

@keyframes pearlFloat {
  0%, 100% { translate: 0 0; }
  50% { translate: 0 -14px; }
}

.hero-inner {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.95fr);
  gap: clamp(24px, 4vw, 48px);
  align-items: center;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-blue), var(--accent-purple));
  box-shadow: 0 0 0 4px rgba(114, 156, 244, 0.2);
}

.hero-h1 {
  margin: 0;
  font-size: clamp(2.1rem, 4.5vw, 3.5rem);
  font-weight: 800;
  line-height: 1.18;
  letter-spacing: -0.025em;
  color: var(--text-main);
}

.h1-line {
  display: block;
  animation: lineReveal 0.72s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes lineReveal {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.hero-subtitle {
  margin: 20px 0 0;
  font-size: clamp(1rem, 1.4vw, 1.18rem);
  line-height: 1.75;
  color: var(--text-secondary);
  max-width: 610px;
  animation: lineReveal 0.78s cubic-bezier(0.22, 1, 0.36, 1) 0.16s both;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
  animation: lineReveal 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.28s both;
}

.hero-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 32px;
  animation: lineReveal 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.38s both;
}

.metric-chip {
  background: rgba(255, 255, 255, 0.76);
  border: 1px solid var(--border-soft);
  border-radius: 14px;
  padding: 12px 14px;
}

.metric-chip strong {
  display: block;
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--text-main);
}

.metric-chip span {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.4;
}

.hero-glass-panel {
  padding: 26px;
  animation: lineReveal 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.24s both;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border-soft);
}

.panel-badge {
  font-size: 13px;
  font-weight: 700;
  color: #5b45a8;
}

.panel-date {
  font-size: 12px;
  color: var(--text-secondary);
}

.panel-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.panel-list li {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.panel-list strong {
  font-size: 14.5px;
  color: var(--text-main);
}

.panel-list span {
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.panel-footer {
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--border-soft);
  font-size: 13.5px;
  font-weight: 600;
}

.panel-footer a {
  color: #5a84e8;
  text-decoration: none;
}

.panel-footer a:hover {
  text-decoration: underline;
}

@media (max-width: 960px) {
  .hero-inner {
    grid-template-columns: 1fr;
  }
  .orb-primary {
    width: 240px;
    height: 240px;
    right: -40px;
    top: -20px;
  }
}

@media (max-width: 600px) {
  .hero-metrics {
    grid-template-columns: 1fr;
  }
  .hero-actions .pearl-btn {
    width: 100%;
  }
}
</style>
