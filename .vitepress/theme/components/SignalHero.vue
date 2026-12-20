<script setup lang="ts">
const indexItems = [
  { num: '01', label: '品牌研究', desc: '六家核实档案与动态扩展库', href: '#brand-archive' },
  { num: '02', label: '线路档案', desc: '中转 / BGP / 直连 / IEPL / IPLC', href: '#route-research' },
  { num: '03', label: '客户端指南', desc: 'Win / Mac / Android / iOS / Linux', href: '#client-hub' },
  { num: '04', label: '套餐对比', desc: '折前原价、优惠码与单价核算', href: '#package-matrix' }
]

const tickerItems = [
  { code: 'INDEX 01', label: '2026—2027 梯子推荐总榜', href: '/ranking/' },
  { code: 'INDEX 02', label: '光年梯（GNT80）· 第1名档案', href: '/brands/brand-01' },
  { code: 'INDEX 03', label: '极连云（JLY888）· 第2名档案', href: '/brands/brand-02' },
  { code: 'INDEX 04', label: 'IEPL 与 IPLC 专线架构研究', href: '/routes/iepl-vs-iplc' },
  { code: 'INDEX 05', label: 'VLESS / Trojan / Hysteria2 协议档案', href: '/protocols/' },
  { code: 'INDEX 06', label: 'Clash Verge Rev 桌面端指南', href: '/clients/clash-verge-rev' },
  { code: 'INDEX 07', label: 'Shadowrocket 小火箭配置', href: '/clients/shadowrocket' },
  { code: 'INDEX 08', label: '原生 IP 与静态住宅 ISP 辨别', href: '/routes/ip-types' }
]
</script>

<template>
  <header class="sa-hero" aria-labelledby="sa-hero-title">
    <!-- 克制的瑞士坐标网格与信号轨迹 SVG 背景 -->
    <div class="hero-grid-bg" aria-hidden="true">
      <svg class="hero-svg" viewBox="0 0 1440 620" fill="none" preserveAspectRatio="xMidYMid slice">
        <g stroke="rgba(230,240,220,0.06)" stroke-width="1">
          <line x1="0" y1="120" x2="1440" y2="120" />
          <line x1="0" y1="310" x2="1440" y2="310" />
          <line x1="0" y1="500" x2="1440" y2="500" />
          <line x1="360" y1="0" x2="360" y2="620" />
          <line x1="720" y1="0" x2="720" y2="620" />
          <line x1="1080" y1="0" x2="1080" y2="620" />
        </g>
        <!-- 右上至右下细线信号轨迹（非球体、非卡片） -->
        <path
          class="signal-trace"
          d="M940 88 L1080 88 L1132 190 L1218 142 L1278 272 L1390 272"
          stroke="rgba(199,243,107,0.42)"
          stroke-width="1.4"
        />
        <path
          d="M1080 310 L1185 310 L1232 395 L1360 395"
          stroke="rgba(230,240,220,0.14)"
          stroke-width="1"
          stroke-dasharray="4 4"
        />
        <rect x="936" y="84" width="8" height="8" fill="#c7f36b" />
        <rect x="1128" y="186" width="6" height="6" fill="#101210" stroke="#c7f36b" stroke-width="1.5" />
        <rect x="1274" y="268" width="6" height="6" fill="#ff8859" />
        <text x="1090" y="76" fill="rgba(230,240,220,0.28)" font-family="monospace" font-size="11">NODE-HK // 22.3193° N</text>
        <text x="1245" y="256" fill="rgba(230,240,220,0.28)" font-family="monospace" font-size="11">IEPL-SIG // VERIFIED</text>
        <text x="1245" y="384" fill="rgba(230,240,220,0.22)" font-family="monospace" font-size="11">GRID-04 // TIZIR.BLOG</text>
      </svg>
    </div>

    <div class="sa-wrap hero-content">
      <!-- 第一层：顶部小型栏目编号 -->
      <div class="hero-topline">
        <span class="hero-field-tag">FIELD NOTES / 2026—2027 / TIZIR RESEARCH</span>
        <span class="hero-rev">SIGNAL ARCHIVE · REV 2026.12</span>
      </div>

      <!-- 第二层：全宽不对称超大字号主标题（冷白 + 荧光绿） -->
      <div class="hero-headline-block">
        <h1 id="sa-hero-title" class="hero-h1">
          <span class="h1-mask"><span class="h1-row row-year">2026—2027</span></span>
          <span class="h1-mask"><span class="h1-row row-main">梯子推荐<span class="row-dot">。</span></span></span>
        </h1>
      </div>

      <!-- 第三层：不对称下栏（左侧副标题 + 双操作入口，右侧留白与技术注记） -->
      <div class="hero-lower-grid">
        <div class="hero-sub-col">
          <p class="hero-subtitle">
            从线路架构、品牌档案、套餐规则到客户端兼容，建立一套持续更新的梯子选择参考体系。
          </p>
          <div class="hero-cta-row">
            <a href="#ranking-dossier" class="sa-btn sa-btn-primary">查看推荐榜单 →</a>
            <a href="#brand-archive" class="sa-btn sa-btn-ghost">进入品牌数据库</a>
          </div>
        </div>
        <div class="hero-annotation" aria-hidden="true">
          <span class="ann-key">ARCHIVE SCOPE</span>
          <span class="ann-val">96 篇独立研究文档 · 6 家核实品牌 · 28 档折前套餐 · 5 大系统客户端</span>
        </div>
      </div>

      <!-- 第四层：横向信息索引 01-04 -->
      <nav class="hero-index-strip" aria-label="核心研究索引">
        <a v-for="item in indexItems" :key="item.num" :href="item.href" class="index-cell">
          <span class="index-num">{{ item.num }} /</span>
          <span class="index-name">{{ item.label }}</span>
          <span class="index-desc">{{ item.desc }}</span>
        </a>
      </nav>
    </div>

    <!-- 第六层：首屏下方横向滚动栏目索引带 -->
    <div class="hero-ticker-bar" aria-label="栏目快速索引带">
      <div class="ticker-track">
        <a v-for="t in [...tickerItems, ...tickerItems]" :key="t.code + Math.random()" :href="t.href" class="ticker-item">
          <span class="ticker-code">{{ t.code }}</span>
          <span class="ticker-label">{{ t.label }}</span>
        </a>
      </div>
    </div>
  </header>
</template>

<style scoped>
.sa-hero {
  position: relative;
  background-color: var(--bg-main);
  border-bottom: 1px solid var(--border-strong);
  overflow: hidden;
  padding-top: clamp(36px, 5vw, 68px);
}

.hero-grid-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.hero-svg {
  width: 100%;
  height: 100%;
  opacity: 0.9;
}

.signal-trace {
  stroke-dasharray: 900;
  stroke-dashoffset: 900;
  animation: traceDraw 2.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes traceDraw {
  to {
    stroke-dashoffset: 0;
  }
}

.hero-content {
  position: relative;
  z-index: 2;
}

.hero-topline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.08em;
}

.hero-field-tag {
  color: var(--accent-primary);
  font-weight: 700;
}

.hero-rev {
  color: var(--text-muted);
}

.hero-headline-block {
  padding: clamp(28px, 4.5vw, 54px) 0 clamp(22px, 3vw, 36px);
}

.hero-h1 {
  margin: 0;
  font-weight: 900;
  letter-spacing: -0.035em;
  line-height: 1.02;
}

.h1-mask {
  display: block;
  overflow: hidden;
}

.h1-row {
  display: block;
  animation: maskRise 0.72s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.row-year {
  font-family: var(--font-mono);
  font-size: clamp(2.1rem, 5.2vw, 4.6rem);
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.04em;
}

.row-main {
  font-size: clamp(3rem, 8.6vw, 7.2rem);
  color: var(--accent-primary);
  margin-top: 6px;
  animation-delay: 0.12s;
}

.row-dot {
  color: var(--text-main);
}

@keyframes maskRise {
  from {
    opacity: 0;
    transform: translateY(105%);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.hero-lower-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.65fr);
  gap: 28px;
  align-items: end;
  padding-bottom: clamp(28px, 4vw, 44px);
}

.hero-subtitle {
  margin: 0;
  font-size: clamp(1rem, 1.45vw, 1.22rem);
  line-height: 1.72;
  color: var(--text-secondary);
  max-width: 640px;
}

.hero-cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}

.hero-annotation {
  border-left: 1px solid var(--border-strong);
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ann-key {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
  letter-spacing: 0.08em;
}

.ann-val {
  font-family: var(--font-mono);
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--text-secondary);
}

/* 第四层：横向信息索引 01-04 */
.hero-index-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-top: 1px solid var(--border-strong);
}

.index-cell {
  padding: 18px 16px 22px 0;
  border-right: 1px solid var(--border);
  text-decoration: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: background-color 0.18s ease, padding-left 0.18s ease;
}

.index-cell:not(:first-child) {
  padding-left: 16px;
}

.index-cell:last-child {
  border-right: none;
}

.index-cell:hover {
  background-color: rgba(199, 243, 107, 0.04);
}

.index-num {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  color: var(--accent-primary);
}

.index-name {
  font-size: 15px;
  font-weight: 800;
  color: var(--text-main);
}

.index-desc {
  font-size: 12.5px;
  color: var(--text-muted);
  line-height: 1.45;
}

/* 第六层：横向滚动栏目索引带 */
.hero-ticker-bar {
  border-top: 1px solid var(--border-strong);
  background-color: var(--bg-secondary);
  overflow: hidden;
  white-space: nowrap;
  padding: 11px 0;
}

.ticker-track {
  display: inline-flex;
  align-items: center;
  gap: 32px;
  animation: tickerScroll 36s linear infinite;
}

.hero-ticker-bar:hover .ticker-track {
  animation-play-state: paused;
}

@keyframes tickerScroll {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

.ticker-item {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.ticker-item:hover {
  color: var(--accent-primary);
}

.ticker-code {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--accent-primary);
  padding: 1px 6px;
  border: 1px solid rgba(199, 243, 107, 0.3);
}

@media (max-width: 960px) {
  .hero-lower-grid {
    grid-template-columns: 1fr;
  }
  .hero-annotation {
    border-left: none;
    border-top: 1px solid var(--border);
    padding-left: 0;
    padding-top: 14px;
  }
  .hero-index-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .index-cell {
    border-bottom: 1px solid var(--border);
    padding: 14px 12px;
  }
  .index-cell:nth-child(2n) {
    border-right: none;
  }
}

@media (max-width: 560px) {
  .hero-index-strip {
    grid-template-columns: 1fr;
  }
  .index-cell {
    border-right: none;
    padding: 13px 0;
  }
  .index-cell:not(:first-child) {
    padding-left: 0;
  }
  .hero-cta-row .sa-btn {
    width: 100%;
  }
}
</style>
