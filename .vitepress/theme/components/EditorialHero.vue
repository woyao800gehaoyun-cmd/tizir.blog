<script setup lang="ts">
import { visibleBrands } from '@data/index'

const topThree = visibleBrands.slice(0, 3)

const dispatches = [
  { tag: '专题对比', title: '梯子月付与年付区别：现金流与防跑路权衡', href: '/comparison/monthly-vs-yearly' },
  { tag: '线路图解', title: 'IEPL 和 IPLC 专线区别：普通人有必要加钱吗', href: '/routes/iepl-vs-iplc' },
  { tag: '桌面客户端', title: 'Clash Verge Rev 安装、订阅导入与 TUN 指南', href: '/clients/clash-verge-rev' },
  { tag: 'IP 辨别', title: '原生 IP、家宽住宅 IP 与机房 IP 怎么自检', href: '/routes/ip-types' }
]

const scoreBars = [
  { label: '晚高峰稳定性', gnt: 96, jly: 93, avg: 78 },
  { label: '三网线路质量', gnt: 95, jly: 92, avg: 76 },
  { label: '高峰速度表现', gnt: 94, jly: 93, avg: 75 },
  { label: '客服工单速度', gnt: 97, jly: 94, avg: 72 }
]
</script>

<template>
  <header class="mp-masthead-hero" aria-labelledby="mp-hero-h1">
    <div class="mp-wrap">
      <!-- 报刊头版刊头（双线分割） -->
      <div class="masthead-bar">
        <span class="mh-left">VOL. 2026—2027 · NO. 12</span>
        <span class="mh-center">TIZIR.BLOG · 独立中文网络技术与梯子评鉴专刊</span>
        <span class="mh-right">最近核实：2026-12-20</span>
      </div>

      <!-- 三栏报刊头版构图（左：前三速览 / 中：主标题与核心评鉴 / 右：专题速递） -->
      <div class="broadsheet-grid">
        <!-- 左栏：前三名快速入口 -->
        <aside class="bs-left" aria-label="综合榜单前三速览">
          <div class="col-kicker">编辑部前三速览</div>
          <ol class="podium-list">
            <li v-for="b in topThree" :key="b.id" class="podium-item">
              <div class="pd-head">
                <span class="pd-rank" :class="b.ranking === 1 ? 'is-one' : b.ranking === 2 ? 'is-two' : ''">
                  第 {{ b.ranking }} 名
                </span>
                <code v-if="b.promotionCode" class="pd-code">{{ b.promotionCode }}</code>
              </div>
              <a :href="`/brands/${b.slug}`" class="pd-name">{{ b.name }}</a>
              <p class="pd-note">{{ b.slotLabel }}</p>
              <div class="pd-links">
                <a :href="`/brands/${b.slug}`">看档案</a>
                <span>·</span>
                <a
                  v-if="b.registerUrl"
                  :href="b.registerUrl"
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  class="pd-go"
                >
                  官网直达 ↗
                </a>
              </div>
            </li>
          </ol>
        </aside>

        <!-- 中央头版主栏：衬线大标题 + 导语 + 评鉴对比图 -->
        <div class="bs-center">
          <div class="lead-badge">2026—2027 年度旗舰评鉴</div>
          <h1 id="mp-hero-h1" class="bs-h1">
            2026—2027 梯子推荐排行榜
          </h1>
          <p class="bs-lead">
            不靠低价噱头或虚标流量排座次。站在真实消费者的日常视角，综合考察晚高峰稳定性、三网线路扎实度、速度表现与客服工单处理效率——<strong>光年梯</strong>与<strong>极连云</strong>凭省心体验稳居前二。
          </p>

          <div class="bs-actions">
            <a href="#ranking-ledger" class="mp-btn mp-btn-vermilion">查阅完整六强总榜 ↓</a>
            <a href="#brand-directory" class="mp-btn mp-btn-outline">按条件筛选品牌</a>
          </div>

          <!-- 刊物式横向评鉴维度图（非卡片、非球体） -->
          <div class="editorial-chart" aria-label="前两名核心体验维度示意">
            <div class="chart-head">
              <strong>为什么把光年梯排第一、极连云排第二？</strong>
              <span class="chart-legend">
                <i class="lg-v"></i> 光年梯
                <i class="lg-t"></i> 极连云
              </span>
            </div>
            <div class="chart-rows">
              <div v-for="row in scoreBars" :key="row.label" class="chart-row">
                <span class="cr-label">{{ row.label }}</span>
                <div class="cr-bars">
                  <div class="bar-track">
                    <span class="bar-fill bar-v" :style="{ width: `${row.gnt}%` }"></span>
                  </div>
                  <div class="bar-track">
                    <span class="bar-fill bar-t" :style="{ width: `${row.jly}%` }"></span>
                  </div>
                </div>
              </div>
            </div>
            <p class="chart-caption">注：图示用于直观呈现编辑部权重侧重（稳定性、线路、高峰速度与客服效率高于单纯低价）。</p>
          </div>
        </div>

        <!-- 右栏：本期专题速递 -->
        <aside class="bs-right" aria-label="本期专题速递">
          <div class="col-kicker">本期深度专题</div>
          <ul class="dispatch-col">
            <li v-for="d in dispatches" :key="d.href">
              <a :href="d.href" class="dc-link">
                <span class="dc-tag">{{ d.tag }}</span>
                <strong>{{ d.title }}</strong>
              </a>
            </li>
          </ul>

          <div class="bs-quick-box">
            <div class="qb-title">快速直达专栏</div>
            <div class="qb-links">
              <a href="/brands/packages">28 档折前套餐表</a>
              <a href="/clients/">五大平台客户端</a>
              <a href="/protocols/">协议技术档案</a>
              <a href="/guides/beginner-tutorial">新手五步教程</a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </header>
</template>

<style scoped>
.mp-masthead-hero {
  background-color: var(--bg-main);
  padding: 20px 0 clamp(36px, 5vw, 58px);
  border-bottom: 2px solid var(--border-ink);
}

.masthead-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 0;
  border-top: 1px solid var(--border-ink);
  border-bottom: 3px double var(--border-ink);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--text-secondary);
  margin-bottom: clamp(24px, 3vw, 36px);
}

.mh-center {
  color: var(--text-main);
  font-family: var(--font-serif);
  font-size: 13px;
}

.broadsheet-grid {
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr) 260px;
  gap: 0;
  align-items: start;
}

.bs-left {
  padding-right: 26px;
  border-right: 1px solid var(--border-strong);
}

.bs-center {
  padding: 0 34px;
}

.bs-right {
  padding-left: 26px;
  border-left: 1px solid var(--border-strong);
}

.col-kicker {
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--accent-vermilion);
  padding-bottom: 10px;
  border-bottom: 1.5px solid var(--border-ink);
  margin-bottom: 14px;
}

.podium-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.podium-item {
  padding-bottom: 15px;
  border-bottom: 1px solid var(--border);
}

.podium-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.pd-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.pd-rank {
  font-size: 11px;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 2px;
  background-color: var(--bg-subtle);
  color: var(--text-main);
}

.pd-rank.is-one {
  background-color: var(--accent-vermilion);
  color: #fffdf9;
}

.pd-rank.is-two {
  background-color: var(--accent-teal);
  color: #fffdf9;
}

.pd-code {
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 700;
  color: var(--accent-vermilion);
}

.pd-name {
  display: block;
  font-family: var(--font-serif);
  font-size: 1.2rem;
  font-weight: 900;
  color: var(--text-main);
  text-decoration: none;
  margin-bottom: 4px;
}

.pd-name:hover {
  color: var(--accent-vermilion);
}

.pd-note {
  margin: 0 0 8px;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--text-secondary);
}

.pd-links {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  font-weight: 700;
}

.pd-links a {
  color: var(--text-main);
  text-decoration: none;
}

.pd-links .pd-go {
  color: var(--accent-vermilion);
}

.pd-links a:hover {
  text-decoration: underline;
}

/* 中央主栏 */
.lead-badge {
  display: inline-block;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--accent-vermilion);
  margin-bottom: 10px;
}

.bs-h1 {
  font-family: var(--font-serif);
  margin: 0 0 18px;
  font-size: clamp(2.15rem, 4.2vw, 3.35rem);
  font-weight: 900;
  line-height: 1.14;
  letter-spacing: -0.02em;
  color: var(--text-main);
}

.bs-lead {
  margin: 0;
  font-size: 15.5px;
  line-height: 1.78;
  color: #3a3731;
}

.bs-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 22px;
}

.editorial-chart {
  margin-top: 28px;
  padding: 18px 20px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-top: 3px solid var(--border-ink);
}

.chart-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 13.5px;
}

.chart-legend {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: var(--text-secondary);
}

.lg-v,
.lg-t {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 2px;
  margin-right: 3px;
}

.lg-v {
  background-color: var(--accent-vermilion);
}

.lg-t {
  background-color: var(--accent-teal);
}

.chart-rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.chart-row {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  align-items: center;
  gap: 12px;
}

.cr-label {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text-main);
}

.cr-bars {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.bar-track {
  height: 7px;
  background-color: var(--bg-subtle);
  overflow: hidden;
}

.bar-fill {
  display: block;
  height: 100%;
}

.bar-v {
  background-color: var(--accent-vermilion);
}

.bar-t {
  background-color: var(--accent-teal);
}

.chart-caption {
  margin: 12px 0 0;
  font-size: 11.5px;
  color: var(--text-muted);
}

/* 右栏：专题速递 */
.dispatch-col {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dispatch-col li {
  padding-bottom: 13px;
  border-bottom: 1px solid var(--border);
}

.dc-link {
  text-decoration: none;
  display: block;
}

.dc-tag {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  color: var(--accent-teal);
  margin-bottom: 4px;
}

.dc-link strong {
  display: block;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--text-main);
}

.dc-link:hover strong {
  color: var(--accent-vermilion);
}

.bs-quick-box {
  margin-top: 18px;
  padding: 14px;
  background-color: var(--bg-subtle);
  border: 1px solid var(--border-strong);
}

.qb-title {
  font-size: 12px;
  font-weight: 800;
  color: var(--text-main);
  margin-bottom: 10px;
}

.qb-links {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.qb-links a {
  font-size: 13px;
  font-weight: 600;
  color: var(--accent-teal);
  text-decoration: none;
}

.qb-links a:hover {
  color: var(--accent-vermilion);
  text-decoration: underline;
}

@media (max-width: 1080px) {
  .broadsheet-grid {
    grid-template-columns: 1fr;
    gap: 28px;
  }
  .bs-left,
  .bs-center,
  .bs-right {
    padding: 0;
    border: none;
  }
  .bs-center {
    order: -1;
    padding-bottom: 24px;
    border-bottom: 1.5px solid var(--border-ink);
  }
  .podium-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr));
    gap: 16px;
  }
}

@media (max-width: 560px) {
  .bs-actions .mp-btn {
    width: 100%;
  }
}
</style>
