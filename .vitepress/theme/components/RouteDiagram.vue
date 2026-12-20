<script setup lang="ts">
import { ref, computed } from 'vue'

const props = withDefaults(
  defineProps<{
    initialTab?: 'transit' | 'bgp' | 'direct' | 'iepl' | 'iplc'
  }>(),
  {
    initialTab: 'transit'
  }
)

const active = ref<'transit' | 'bgp' | 'direct' | 'iepl' | 'iplc'>(props.initialTab)

const specs = {
  transit: {
    code: '图解 01',
    name: '中转线路（Transit）',
    hop1: '本地设备',
    hop2: '国内中转入口',
    hop3: '优化跨境传输',
    hop4: '海外落地节点',
    stability: '高（晚高峰抗抖动强）',
    cost: '中等（日常主力首选）',
    summary: '先接入国内低延迟中转机，再统一调度跨境带宽至海外落地，避开普通家宽直连国际出口拥塞。',
    url: '/routes/transit'
  },
  bgp: {
    code: '图解 02',
    name: 'BGP 多线融合',
    hop1: '电信/联通/移动',
    hop2: '多线 BGP 入口',
    hop3: '动态路由选路',
    hop4: '海外落地集群',
    stability: '高（跨网绕路极少）',
    cost: '中高（三网冗余）',
    summary: '聚合三大运营商接入，单条链路拥塞时自动动态选路，显著改善跨运营商延迟波动。',
    url: '/routes/bgp'
  },
  direct: {
    code: '图解 03',
    name: '公网直连（Direct）',
    hop1: '本地设备',
    hop2: '本地运营商',
    hop3: '公网国际出口',
    hop4: '海外服务器',
    stability: '中低（晚高峰易丢包）',
    cost: '较低（架构简单）',
    summary: '不经国内中转服务器直接走运营商公网出境，成本低但晚高峰 20:00–23:00 易拥堵。',
    url: '/routes/direct'
  },
  iepl: {
    code: '图解 04',
    name: 'IEPL 以太网专线',
    hop1: '本地设备',
    hop2: '国内专线入口',
    hop3: 'L2 点对点专线',
    hop4: '海外低延迟落地',
    stability: '极高（绕开公网拥堵）',
    cost: '较高（企业级专线）',
    summary: '二层点对点国际以太网专线，独立通道不与普通公网争抢出口，适合对低延迟敏感的办公场景。',
    url: '/routes/iepl'
  },
  iplc: {
    code: '图解 05',
    name: 'IPLC 国际私有电路',
    hop1: '本地设备',
    hop2: '国内核心口岸',
    hop3: '独享物理专线',
    hop4: '海外端到端机房',
    stability: '极高（物理级隔离）',
    cost: '高（带宽成本昂贵）',
    summary: '端到端国际私有租用电路，独立硬管道传输，稳定性顶级但单价高，需辨别市场伪专线宣传。',
    url: '/routes/iplc'
  }
}

const current = computed(() => specs[active.value])
</script>

<template>
  <div class="mp-blueprint">
    <div class="bp-tabs" role="tablist" aria-label="线路结构图解切换">
      <button
        v-for="(item, key) in specs"
        :key="key"
        type="button"
        role="tab"
        class="bp-tab"
        :aria-selected="active === key"
        :class="{ active: active === key }"
        @click="active = key"
      >
        {{ item.name.split('（')[0] }}
      </button>
    </div>

    <div class="bp-body">
      <div class="bp-head">
        <span class="mp-badge mp-badge-teal">{{ current.code }}</span>
        <h3>{{ current.name }}</h3>
        <a :href="current.url" class="bp-link">阅读完整技术解读 →</a>
      </div>

      <div class="bp-svg-wrap">
        <svg viewBox="0 0 920 140" fill="none" role="img" :aria-label="`${current.name} 架构示意图`">
          <defs>
            <marker id="mpArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D5C57" />
            </marker>
          </defs>
          <line x1="185" y1="62" x2="255" y2="62" stroke="#181715" stroke-width="1.5" marker-end="url(#mpArrow)" />
          <line
            x1="425"
            y1="62"
            x2="495"
            y2="62"
            :stroke="active === 'direct' ? '#C8432B' : '#1D5C57'"
            stroke-width="2.2"
            :stroke-dasharray="active === 'direct' ? '5 4' : 'none'"
            marker-end="url(#mpArrow)"
          />
          <line x1="665" y1="62" x2="735" y2="62" stroke="#181715" stroke-width="1.5" marker-end="url(#mpArrow)" />

          <g>
            <rect x="20" y="30" width="165" height="64" fill="#F6F3EC" stroke="#181715" stroke-width="1.5" />
            <text x="32" y="53" fill="#8A8479" font-family="monospace" font-size="10">01 / CLIENT</text>
            <text x="32" y="77" fill="#181715" font-size="13.5" font-weight="800">{{ current.hop1 }}</text>
          </g>

          <g>
            <rect x="260" y="30" width="165" height="64" fill="#FFFDF9" stroke="#1D5C57" stroke-width="1.8" />
            <text x="272" y="53" fill="#1D5C57" font-family="monospace" font-size="10">02 / INGRESS</text>
            <text x="272" y="77" fill="#181715" font-size="13.5" font-weight="800">{{ current.hop2 }}</text>
          </g>

          <g>
            <rect
              x="500"
              y="30"
              width="165"
              height="64"
              fill="#FFFDF9"
              :stroke="active === 'direct' ? '#C8432B' : '#1D5C57'"
              stroke-width="1.8"
            />
            <text x="512" y="53" :fill="active === 'direct' ? '#C8432B' : '#1D5C57'" font-family="monospace" font-size="10">03 / TRANSIT</text>
            <text x="512" y="77" fill="#181715" font-size="13.5" font-weight="800">{{ current.hop3 }}</text>
          </g>

          <g>
            <rect x="740" y="30" width="160" height="64" fill="#F6F3EC" stroke="#181715" stroke-width="1.5" />
            <text x="752" y="53" fill="#8A8479" font-family="monospace" font-size="10">04 / EGRESS</text>
            <text x="752" y="77" fill="#181715" font-size="13.5" font-weight="800">{{ current.hop4 }}</text>
          </g>

          <text x="20" y="124" fill="#8A8479" font-family="monospace" font-size="10.5">
            TIZIR.BLOG NETWORK BLUEPRINT · {{ current.name }}
          </text>
        </svg>
      </div>

      <div class="bp-foot">
        <p>{{ current.summary }}</p>
        <div class="bp-kv">
          <div>
            <span>晚高峰稳定性</span>
            <strong>{{ current.stability }}</strong>
          </div>
          <div>
            <span>线路成本层级</span>
            <strong>{{ current.cost }}</strong>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mp-blueprint {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-top: 2px solid var(--border-ink);
}

.bp-tabs {
  display: flex;
  flex-wrap: wrap;
  background-color: var(--bg-subtle);
  border-bottom: 1px solid var(--border-strong);
}

.bp-tab {
  padding: 11px 18px;
  border: none;
  border-right: 1px solid var(--border-strong);
  background: transparent;
  color: var(--text-secondary);
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
}

.bp-tab.active {
  background-color: var(--bg-surface);
  color: var(--accent-vermilion);
  box-shadow: inset 0 -2px 0 var(--accent-vermilion);
}

.bp-body {
  padding: 22px;
}

.bp-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.bp-head h3 {
  font-family: var(--font-serif);
  margin: 0 !important;
  font-size: 1.2rem;
  font-weight: 900;
}

.bp-link {
  margin-left: auto;
  font-size: 13px;
  font-weight: 700;
  color: var(--accent-teal);
  text-decoration: none;
}

.bp-link:hover {
  color: var(--accent-vermilion);
}

.bp-svg-wrap {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  background-color: var(--bg-main);
  border: 1px solid var(--border);
  padding: 12px;
}

.bp-svg-wrap svg {
  display: block;
  width: 100%;
  min-width: 640px;
  height: auto;
}

.bp-foot {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 20px;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}

.bp-foot p {
  margin: 0 !important;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-secondary);
}

.bp-kv {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.bp-kv span {
  display: block;
  font-size: 11.5px;
  color: var(--text-muted);
  margin-bottom: 3px;
}

.bp-kv strong {
  font-size: 13px;
  color: var(--text-main);
}

@media (max-width: 768px) {
  .bp-foot {
    grid-template-columns: 1fr;
  }
  .bp-link {
    margin-left: 0;
  }
}
</style>
