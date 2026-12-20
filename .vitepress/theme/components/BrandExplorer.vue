<script setup lang="ts">
import { ref, computed } from 'vue'
import { visibleBrands, allPackages } from '@data/index'

const props = withDefaults(
  defineProps<{
    compact?: boolean
    initialRoute?: string
    initialProtocol?: string
    initialClient?: string
  }>(),
  {
    compact: false,
    initialRoute: '全部',
    initialProtocol: '全部',
    initialClient: '全部'
  }
)

const searchQuery = ref('')
const selectedRoute = ref(props.initialRoute)
const selectedProtocol = ref(props.initialProtocol)
const selectedClient = ref(props.initialClient)
const maxPrice = ref<number | null>(null)
const minTraffic = ref<number | null>(null)

const routeOptions = ['全部', '中转', 'BGP', 'IEPL', 'IPLC', '直连']
const protocolOptions = ['全部', 'Shadowsocks', 'Trojan', 'VLESS', 'Hysteria2']
const clientOptions = ['全部', 'Clash Verge Rev', 'V2RayN', 'Shadowrocket', 'Stash', 'v2rayNG', 'sing-box']

function getPackageLine(brandId: string): string {
  const pkgs = allPackages.filter((p) => p.brandId === brandId && p.status !== 'archived')
  if (!pkgs.length) return '待核实'
  return pkgs
    .slice(0, 3)
    .map((p) => `${p.name.replace(/（.*?）/g, '')} ¥${p.priceCny ?? '?'}`)
    .join(' / ')
}

const filteredBrands = computed(() => {
  return visibleBrands.filter((brand) => {
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.trim().toLowerCase()
      const hay = `${brand.id} ${brand.name} ${brand.promotionCode} ${brand.slotLabel || ''} ${brand.description} ${brand.routeTypes.join(' ')} ${brand.protocols.join(' ')}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    if (selectedRoute.value !== '全部' && !brand.routeTypes.includes(selectedRoute.value)) {
      return false
    }
    if (selectedProtocol.value !== '全部' && !brand.protocols.includes(selectedProtocol.value)) {
      return false
    }
    if (selectedClient.value !== '全部' && !brand.clients.includes(selectedClient.value)) {
      return false
    }
    if (maxPrice.value !== null || minTraffic.value !== null) {
      const brandPkgs = allPackages.filter((p) => p.brandId === brand.id && p.status === 'active')
      if (!brandPkgs.length) return false
      const ok = brandPkgs.some((p) => {
        const okPrice = maxPrice.value === null || (p.priceCny !== null && p.priceCny <= maxPrice.value)
        const okTraffic = minTraffic.value === null || (p.trafficGb !== null && p.trafficGb >= minTraffic.value)
        return okPrice && okTraffic
      })
      if (!ok) return false
    }
    return true
  })
})

function resetFilters() {
  searchQuery.value = ''
  selectedRoute.value = '全部'
  selectedProtocol.value = '全部'
  selectedClient.value = '全部'
  maxPrice.value = null
  minTraffic.value = null
}
</script>

<template>
  <div class="sa-explorer">
    <!-- 工业筛选控制台 -->
    <div class="exp-controls">
      <div class="exp-search-row">
        <label for="brand-quick-search" class="sr-only">搜索梯子品牌档案</label>
        <input
          id="brand-quick-search"
          v-model="searchQuery"
          type="search"
          class="exp-input"
          placeholder="输入品牌名、优惠码（如 GNT80 / JLY888）、线路或关键词…"
        />
        <button type="button" class="exp-reset" @click="resetFilters">重置筛选</button>
      </div>

      <div class="exp-filter-rows">
        <div class="ef-row">
          <span class="ef-label">ROUTE</span>
          <div class="ef-chips">
            <button
              v-for="r in routeOptions"
              :key="r"
              type="button"
              class="ef-chip"
              :class="{ active: selectedRoute === r }"
              @click="selectedRoute = r"
            >
              {{ r }}
            </button>
          </div>
        </div>

        <div class="ef-row">
          <span class="ef-label">PROTOCOL</span>
          <div class="ef-chips">
            <button
              v-for="p in protocolOptions"
              :key="p"
              type="button"
              class="ef-chip"
              :class="{ active: selectedProtocol === p }"
              @click="selectedProtocol = p"
            >
              {{ p }}
            </button>
          </div>
        </div>

        <div v-if="!compact" class="ef-row">
          <span class="ef-label">CLIENT</span>
          <div class="ef-chips">
            <button
              v-for="c in clientOptions"
              :key="c"
              type="button"
              class="ef-chip"
              :class="{ active: selectedClient === c }"
              @click="selectedClient = c"
            >
              {{ c }}
            </button>
          </div>
        </div>

        <div v-if="!compact" class="ef-row ef-selects">
          <label class="ef-sel-label">
            <span>月预算上限</span>
            <select v-model="maxPrice" class="ef-select">
              <option :value="null">不限</option>
              <option :value="20">20 元以内</option>
              <option :value="35">35 元以内</option>
              <option :value="60">60 元以内</option>
            </select>
          </label>
          <label class="ef-sel-label">
            <span>最低流量</span>
            <select v-model="minTraffic" class="ef-select">
              <option :value="null">不限</option>
              <option :value="100">100G+</option>
              <option :value="200">200G+</option>
              <option :value="500">500G+</option>
            </select>
          </label>
        </div>
      </div>
    </div>

    <div class="exp-bar">
      <span>共匹配 <strong>{{ filteredBrands.length }}</strong> 家品牌档案（动态读取 <code>data/brands/</code>，无数量上限）</span>
      <a href="/brands/packages">查看 28 档完整套餐矩阵 →</a>
    </div>

    <div v-if="filteredBrands.length === 0" class="exp-empty">
      当前条件下未找到匹配档案，请点击「重置筛选」恢复全部品牌。
    </div>

    <!-- 瑞士网格研究档案清单（非白色圆角卡片） -->
    <div v-else class="dossier-grid">
      <article v-for="brand in filteredBrands" :key="brand.id" class="dossier-cell">
        <div class="cell-top">
          <span class="cell-code">SA-{{ String(brand.ranking ?? 99).padStart(2, '0') }} · {{ brand.id.toUpperCase() }}</span>
          <span class="sa-tag" :class="brand.verificationStatus === 'verified' ? 'sa-tag-lime' : 'sa-tag-orange'">
            {{ brand.verificationStatus === 'verified' ? '已核实' : '待核实' }}
          </span>
        </div>

        <div class="cell-head">
          <h3>
            <a :href="`/brands/${brand.slug}`">{{ brand.name }}</a>
          </h3>
          <span v-if="brand.promotionCode" class="cell-promo">优惠码 {{ brand.promotionCode }}</span>
        </div>

        <p class="cell-desc">{{ brand.description }}</p>

        <dl class="cell-meta">
          <div>
            <dt>线路资料</dt>
            <dd>{{ brand.routeTypes.length ? brand.routeTypes.join(' / ') : '待核实' }}</dd>
          </div>
          <div>
            <dt>支持协议</dt>
            <dd>{{ brand.protocols.length ? brand.protocols.join(' / ') : '待核实' }}</dd>
          </div>
          <div>
            <dt>套餐概览</dt>
            <dd>{{ getPackageLine(brand.id) }}</dd>
          </div>
          <div>
            <dt>客户端兼容</dt>
            <dd>{{ brand.clients.length ? brand.clients.slice(0, 4).join('、') : '待核实' }}</dd>
          </div>
          <div>
            <dt>最后核实</dt>
            <dd>{{ brand.lastVerified || '待核实' }}</dd>
          </div>
        </dl>

        <div class="cell-actions">
          <a :href="`/brands/${brand.slug}`" class="sa-btn sa-btn-ghost cell-btn">研究档案 →</a>
          <a
            v-if="brand.status === 'active' && brand.registerUrl"
            :href="brand.registerUrl"
            target="_blank"
            rel="noopener noreferrer nofollow"
            class="sa-btn sa-btn-primary cell-btn"
          >
            官网入口 ↗
          </a>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

.exp-controls {
  border: 1px solid var(--border-strong);
  background-color: var(--bg-secondary);
  padding: 18px;
}

.exp-search-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}

.exp-input {
  flex: 1;
  min-width: 220px;
  height: 40px;
  padding: 0 14px;
  background-color: var(--bg-main);
  border: 1px solid var(--border-strong);
  color: var(--text-main);
  font-size: 13.5px;
  box-sizing: border-box;
}

.exp-input:focus {
  outline: none;
  border-color: var(--accent-primary);
}

.exp-reset {
  height: 40px;
  padding: 0 16px;
  background-color: var(--bg-panel);
  border: 1px solid var(--border-strong);
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.exp-reset:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.exp-filter-rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ef-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.ef-label {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  color: var(--text-muted);
  min-width: 74px;
}

.ef-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ef-chip {
  padding: 4px 10px;
  font-size: 12px;
  background-color: var(--bg-main);
  border: 1px solid var(--border);
  color: var(--text-secondary);
  cursor: pointer;
}

.ef-chip.active {
  background-color: var(--accent-primary);
  color: #101210;
  border-color: var(--accent-primary);
  font-weight: 700;
}

.ef-selects {
  padding-top: 10px;
  border-top: 1px solid var(--border);
  gap: 18px;
}

.ef-sel-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.ef-select {
  height: 32px;
  padding: 0 8px;
  background-color: var(--bg-main);
  border: 1px solid var(--border-strong);
  color: var(--text-main);
  font-size: 12.5px;
}

.exp-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-left: 1px solid var(--border-strong);
  border-right: 1px solid var(--border-strong);
  background-color: var(--bg-panel);
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-secondary);
}

.exp-bar strong {
  color: var(--accent-primary);
}

.exp-bar a {
  color: var(--accent-primary);
  text-decoration: none;
}

.exp-empty {
  border: 1px solid var(--border-strong);
  padding: 30px;
  text-align: center;
  color: var(--text-secondary);
}

.dossier-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  border-top: 1px solid var(--border-strong);
  border-left: 1px solid var(--border-strong);
}

.dossier-cell {
  border-right: 1px solid var(--border-strong);
  border-bottom: 1px solid var(--border-strong);
  background-color: var(--bg-secondary);
  padding: 22px;
  display: flex;
  flex-direction: column;
  transition: background-color 0.18s ease;
}

.dossier-cell:hover {
  background-color: var(--bg-panel);
}

.cell-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.cell-code {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--text-muted);
}

.cell-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.cell-head h3 {
  margin: 0 !important;
  font-size: 1.25rem;
  font-weight: 900;
}

.cell-head a {
  color: var(--text-main);
  text-decoration: none;
}

.cell-head a:hover {
  color: var(--accent-primary);
}

.cell-promo {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  color: var(--accent-primary);
}

.cell-desc {
  margin: 0 0 16px !important;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.cell-meta {
  margin: 0 0 18px;
  padding: 12px 0;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 7px;
  flex: 1;
}

.cell-meta > div {
  display: grid;
  grid-template-columns: 84px minmax(0, 1fr);
  gap: 10px;
  font-size: 12.5px;
}

.cell-meta dt {
  font-family: var(--font-mono);
  color: var(--text-muted);
}

.cell-meta dd {
  margin: 0;
  color: var(--text-main);
}

.cell-actions {
  display: flex;
  gap: 10px;
}

.cell-btn {
  flex: 1;
  padding: 9px 12px;
  font-size: 13px;
}

@media (max-width: 820px) {
  .dossier-grid {
    grid-template-columns: 1fr;
  }
}
</style>
