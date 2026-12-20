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
    code: 'ARCH-01',
    name: '中转线路（Transit）',
    hop1: '用户终端',
    hop2: '国内合规入口',
    hop3: '优化跨境链路',
    hop4: '海外落地节点',
    stability: '高（晚高峰抗丢包稳）',
    cost: '中等（日常主力首选）',
    summary: '流量先接入国内低延迟中转机，再由服务商统一调度跨境带宽至海外落地，避开普通家宽直连国际出口拥塞。',
    url: '/routes/transit'
  },
  bgp: {
    code: 'ARCH-02',
    name: 'BGP 多线融合',
    hop1: '电信/联通/移动',
    hop2: '多线 BGP 入口',
    hop3: '动态路由选路',
    hop4: '目标落地集群',
    stability: '高（跨运营商抖动低）',
    cost: '中高（多线冗余）',
    summary: '通过 BGP 协议聚合三网及教育网接入，单条运营商链路波动时自动收敛切换，显著改善跨网绕路问题。',
    url: '/routes/bgp'
  },
  direct: {
    code: 'ARCH-03',
    name: '公网直连（Direct）',
    hop1: '用户终端',
    hop2: '本地运营商',
    hop3: '公网国际出口',
    hop4: '海外服务器',
    stability: '中低（易受晚高峰拥塞）',
    cost: '较低（结构简单）',
    summary: '不经过国内中转服务器，直接走运营商公网出境。成本低但 20:00–23:00 易出现丢包与延迟抖动。',
    url: '/routes/direct'
  },
  iepl: {
    code: 'ARCH-04',
    name: 'IEPL 以太网专线',
    hop1: '用户终端',
    hop2: '国内专线入口',
    hop3: 'L2 点对点专线',
    hop4: '海外低延迟落地',
    stability: '极高（绕开公网拥塞）',
    cost: '较高（企业级电路）',
    summary: '二层点对点国际以太网专线，独立通道不与普通公网抢占出口，晚高峰低延迟、低抖动，适合高频办公。',
    url: '/routes/iepl'
  },
  iplc: {
    code: 'ARCH-05',
    name: 'IPLC 国际私有电路',
    hop1: '用户终端',
    hop2: '国内核心口岸',
    hop3: '独享物理专线',
    hop4: '海外端到端机房',
    stability: '极高（独享硬管道）',
    cost: '高（带宽单价昂贵）',
    summary: '端到端国际私有租用电路，物理级隔离带宽资源，稳定性顶级但成本高昂，需警惕市场“伪 IPLC”噱头。',
    url: '/routes/iplc'
  }
}

const current = computed(() => specs[active.value])
</script>

<template>
  <div class="route-schematic">
    <div class="schematic-tabs" role="tablist" aria-label="线路架构图解切换">
      <button
        v-for="(item, key) in specs"
        :key="key"
        type="button"
        role="tab"
        class="sch-tab"
        :aria-selected="active === key"
        :class="{ active: active === key }"
        @click="active = key"
      >
        <span class="sch-code">{{ item.code }}</span>
        <span>{{ item.name.split('（')[0] }}</span>
      </button>
    </div>

    <div class="schematic-stage">
      <div class="schematic-meta">
        <span class="sa-tag sa-tag-lime">{{ current.code }}</span>
        <h3>{{ current.name }}</h3>
        <a :href="current.url" class="sch-doc-link">阅读完整技术档案 →</a>
      </div>

      <!-- 技术线路结构示意图 SVG -->
      <div class="svg-frame">
        <svg viewBox="0 0 920 150" fill="none" role="img" :aria-label="`${current.name} 传输拓扑结构示意图`">
          <defs>
            <marker id="saArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#c7f36b" />
            </marker>
          </defs>
          <!-- 背景辅助刻度线 -->
          <line x1="20" y1="130" x2="900" y2="130" stroke="rgba(230,240,220,0.12)" stroke-width="1" />

          <!-- 连线 -->
          <line x1="185" y1="64" x2="255" y2="64" stroke="rgba(230,240,220,0.4)" stroke-width="1.5" marker-end="url(#saArrow)" />
          <line
            x1="425"
            y1="64"
            x2="495"
            y2="64"
            :stroke="active === 'direct' ? '#ff8859' : '#c7f36b'"
            stroke-width="2"
            :stroke-dasharray="active === 'direct' ? '5 4' : 'none'"
            marker-end="url(#saArrow)"
          />
          <line x1="665" y1="64" x2="735" y2="64" stroke="rgba(230,240,220,0.4)" stroke-width="1.5" marker-end="url(#saArrow)" />

          <!-- 4 个节点框 -->
          <g>
            <rect x="20" y="34" width="165" height="60" fill="#171a17" stroke="rgba(230,240,220,0.28)" />
            <text x="32" y="56" fill="#737b70" font-family="monospace" font-size="10">HOP 01 // CLIENT</text>
            <text x="32" y="79" fill="#f0f1e9" font-size="13" font-weight="700">{{ current.hop1 }}</text>
          </g>

          <g>
            <rect x="260" y="34" width="165" height="60" fill="#1d211d" stroke="rgba(199,243,107,0.5)" />
            <text x="272" y="56" fill="#c7f36b" font-family="monospace" font-size="10">HOP 02 // INGRESS</text>
            <text x="272" y="79" fill="#f0f1e9" font-size="13" font-weight="700">{{ current.hop2 }}</text>
          </g>

          <g>
            <rect
              x="500"
              y="34"
              width="165"
              height="60"
              fill="#1d211d"
              :stroke="active === 'direct' ? '#ff8859' : '#c7f36b'"
            />
            <text x="512" y="56" :fill="active === 'direct' ? '#ff8859' : '#c7f36b'" font-family="monospace" font-size="10">HOP 03 // LINK</text>
            <text x="512" y="79" fill="#f0f1e9" font-size="13" font-weight="700">{{ current.hop3 }}</text>
          </g>

          <g>
            <rect x="740" y="34" width="160" height="60" fill="#171a17" stroke="rgba(230,240,220,0.28)" />
            <text x="752" y="56" fill="#737b70" font-family="monospace" font-size="10">HOP 04 // EGRESS</text>
            <text x="752" y="79" fill="#f0f1e9" font-size="13" font-weight="700">{{ current.hop4 }}</text>
          </g>

          <text x="20" y="145" fill="#737b70" font-family="monospace" font-size="10">
            SIGNAL ARCHIVE TOPOLOGY SCHEMATIC // {{ current.code }}
          </text>
        </svg>
      </div>

      <div class="schematic-foot">
        <p class="sch-summary">{{ current.summary }}</p>
        <div class="sch-metrics">
          <div>
            <span class="m-k">晚高峰稳定性</span>
            <strong class="m-v">{{ current.stability }}</strong>
          </div>
          <div>
            <span class="m-k">线路成本层级</span>
            <strong class="m-v">{{ current.cost }}</strong>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.route-schematic {
  border: 1px solid var(--border-strong);
  background-color: var(--bg-secondary);
}

.schematic-tabs {
  display: flex;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--border-strong);
  background-color: var(--bg-main);
}

.sch-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: transparent;
  border: none;
  border-right: 1px solid var(--border);
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.sch-tab:hover {
  color: var(--text-main);
  background-color: var(--bg-secondary);
}

.sch-tab.active {
  background-color: var(--bg-panel);
  color: var(--accent-primary);
  box-shadow: inset 0 -2px 0 var(--accent-primary);
}

.sch-code {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
}

.sch-tab.active .sch-code {
  color: var(--accent-primary);
}

.schematic-stage {
  padding: 22px;
}

.schematic-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.schematic-meta h3 {
  margin: 0 !important;
  font-size: 1.12rem;
  color: var(--text-main);
}

.sch-doc-link {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--accent-primary);
  text-decoration: none;
}

.sch-doc-link:hover {
  text-decoration: underline;
}

.svg-frame {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  background-color: var(--bg-main);
  border: 1px solid var(--border);
  padding: 12px;
  box-sizing: border-box;
}

.svg-frame svg {
  display: block;
  width: 100%;
  min-width: 640px;
  height: auto;
}

.schematic-foot {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 20px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
}

.sch-summary {
  margin: 0 !important;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-secondary);
}

.sch-metrics {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.m-k {
  display: block;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.m-v {
  font-size: 13px;
  color: var(--text-main);
}

@media (max-width: 768px) {
  .schematic-foot {
    grid-template-columns: 1fr;
  }
  .sch-doc-link {
    margin-left: 0;
  }
}
</style>
