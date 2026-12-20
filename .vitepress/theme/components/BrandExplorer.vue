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

function pkgSummary(brandId: string): string {
  const pkgs = allPackages.filter((p) => p.brandId === brandId && p.status !== 'archived')
  if (!pkgs.length) return '待核实'
  return pkgs
    .slice(0, 3)
    .map((p) => `${p.name.replace(/（.*?）/g, '')} ¥${p.priceCny ?? '?'}`)
    .join(' · ')
}

const filteredBrands = computed(() => {
  return visibleBrands.filter((brand) => {
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.trim().toLowerCase()
      const hay = `${brand.id} ${brand.name} ${brand.promotionCode} ${brand.description} ${brand.routeTypes.join(' ')} ${brand.protocols.join(' ')}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    if (selectedRoute.value !== '全部' && !brand.routeTypes.includes(selectedRoute.value)) return false
    if (selectedProtocol.value !== '全部' && !brand.protocols.includes(selectedProtocol.value)) return false
    if (selectedClient.value !== '全部' && !brand.clients.includes(selectedClient.value)) return false
    if (maxPrice.value !== null || minTraffic.value !== null) {
      const pkgs = allPackages.filter((p) => p.brandId === brand.id && p.status === 'active')
      if (!pkgs.length) return false
      const matched = pkgs.some((p) => {
        const okP = maxPrice.value === null || (p.priceCny !== null && p.priceCny <= maxPrice.value)
        const okT = minTraffic.value === null || (p.trafficGb !== null && p.trafficGb >= minTraffic.value)
        return okP && okT
      })
      if (!matched) return false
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
  <div class="mp-explorer">
    <div class="ex-panel">
      <div class="ex-top">
        <label for="brand-quick-search" class="sr-only">搜索梯子品牌</label>
        <input
          id="brand-quick-search"
          v-model="searchQuery"
          type="search"
          class="ex-input"
          placeholder="搜索品牌名、优惠码（如 GNT80 / JLY888）、线路或关键词…"
        />
        <button type="button" class="ex-reset" @click="resetFilters">重置条件</button>
      </div>

      <div class="ex-filters">
        <div class="ex-row">
          <span class="ex-lbl">线路类型</span>
          <div class="ex-chips">
            <button
              v-for="r in routeOptions"
              :key="r"
              type="button"
              class="ex-chip"
              :class="{ active: selectedRoute === r }"
              @click="selectedRoute = r"
            >
              {{ r }}
            </button>
          </div>
        </div>

        <div class="ex-row">
          <span class="ex-lbl">传输协议</span>
          <div class="ex-chips">
            <button
              v-for="p in protocolOptions"
              :key="p"
              type="button"
              class="ex-chip"
              :class="{ active: selectedProtocol === p }"
              @click="selectedProtocol = p"
            >
              {{ p }}
            </button>
          </div>
        </div>

        <div v-if="!compact" class="ex-row">
          <span class="ex-lbl">客户端</span>
          <div class="ex-chips">
            <button
              v-for="c in clientOptions"
              :key="c"
              type="button"
              class="ex-chip"
              :class="{ active: selectedClient === c }"
              @click="selectedClient = c"
            >
              {{ c }}
            </button>
          </div>
        </div>

        <div v-if="!compact" class="ex-row ex-selects">
          <label class="ex-sel">
            <span>月预算上限</span>
            <select v-model="maxPrice">
              <option :value="null">不限</option>
              <option :value="20">20 元以内</option>
              <option :value="35">35 元以内</option>
              <option :value="60">60 元以内</option>
            </select>
          </label>
          <label class="ex-sel">
            <span>最低月流量</span>
            <select v-model="minTraffic">
              <option :value="null">不限</option>
              <option :value="100">100G+</option>
              <option :value="200">200G+</option>
              <option :value="500">500G+</option>
            </select>
          </label>
        </div>
      </div>
    </div>

    <div class="ex-summary">
      <span>共匹配 <strong>{{ filteredBrands.length }}</strong> 家核实档案（动态加载，支持无限扩展）</span>
      <a href="/brands/packages">查看完整 28 档折前套餐表 →</a>
    </div>

    <div v-if="filteredBrands.length === 0" class="ex-empty">
      未找到符合当前筛选条件的品牌档案，可点击「重置条件」恢复全部品牌。
    </div>

    <div v-else class="ex-cards">
      <article
        v-for="brand in filteredBrands"
        :key="brand.id"
        class="ex-card"
        :class="{ 'spine-vermilion': brand.ranking === 1, 'spine-teal': brand.ranking === 2 }"
      >
        <div class="ec-top">
          <span class="ec-num">NO.{{ String(brand.ranking ?? 99).padStart(2, '0') }}</span>
          <span v-if="brand.promotionCode" class="ec-promo">优惠码 {{ brand.promotionCode }}</span>
        </div>

        <h3 class="ec-name">
          <a :href="`/brands/${brand.slug}`">{{ brand.name }}</a>
        </h3>
        <p class="ec-desc">{{ brand.description }}</p>

        <dl class="ec-specs">
          <div>
            <dt>线路架构</dt>
            <dd>{{ brand.routeTypes.join(' / ') || '待核实' }}</dd>
          </div>
          <div>
            <dt>核心套餐</dt>
            <dd>{{ pkgSummary(brand.id) }}</dd>
          </div>
          <div>
            <dt>核实日期</dt>
            <dd>{{ brand.lastVerified || '待核实' }}</dd>
          </div>
        </dl>

        <div class="ec-actions">
          <a :href="`/brands/${brand.slug}`" class="mp-btn mp-btn-outline ec-btn">阅读档案</a>
          <a
            v-if="brand.status === 'active' && brand.registerUrl"
            :href="brand.registerUrl"
            target="_blank"
            rel="noopener noreferrer nofollow"
            class="mp-btn mp-btn-ink ec-btn"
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

.ex-panel {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-strong);
  padding: 20px;
  margin-bottom: 16px;
}

.ex-top {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}

.ex-input {
  flex: 1;
  min-width: 220px;
  height: 40px;
  padding: 0 14px;
  background-color: var(--bg-main);
  border: 1px solid var(--border-strong);
  border-radius: 3px;
  color: var(--text-main);
  font-size: 14px;
  box-sizing: border-box;
}

.ex-input:focus {
  outline: none;
  border-color: var(--accent-vermilion);
}

.ex-reset {
  height: 40px;
  padding: 0 16px;
  border-radius: 3px;
  border: 1px solid var(--border-ink);
  background-color: transparent;
  color: var(--text-main);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.ex-filters {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ex-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.ex-lbl {
  font-size: 12.5px;
  font-weight: 800;
  color: var(--text-secondary);
  min-width: 68px;
}

.ex-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ex-chip {
  padding: 4px 11px;
  border-radius: 3px;
  border: 1px solid var(--border-strong);
  background-color: var(--bg-main);
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.ex-chip.active {
  background-color: var(--accent-vermilion);
  border-color: var(--accent-vermilion);
  color: #fffdf9;
}

.ex-selects {
  padding-top: 10px;
  border-top: 1px solid var(--border);
  gap: 18px;
}

.ex-sel {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-secondary);
}

.ex-sel select {
  height: 32px;
  padding: 0 8px;
  border: 1px solid var(--border-strong);
  background-color: var(--bg-main);
  color: var(--text-main);
}

.ex-summary {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  font-size: 13px;
  color: var(--text-secondary);
}

.ex-summary strong {
  color: var(--accent-vermilion);
}

.ex-summary a {
  color: var(--accent-teal);
  font-weight: 700;
  text-decoration: none;
}

.ex-empty {
  padding: 32px;
  text-align: center;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-strong);
  color: var(--text-secondary);
}

.ex-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr));
  gap: 20px;
}

.ex-card {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-top: 4px solid var(--border-ink);
  padding: 22px;
  display: flex;
  flex-direction: column;
}

.ex-card.spine-vermilion {
  border-top-color: var(--accent-vermilion);
}

.ex-card.spine-teal {
  border-top-color: var(--accent-teal);
}

.ec-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.ec-num {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 800;
  color: var(--text-muted);
}

.ec-promo {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  color: var(--accent-vermilion);
}

.ec-name {
  font-family: var(--font-serif);
  margin: 0 0 8px !important;
  font-size: 1.3rem;
  font-weight: 900;
}

.ec-name a {
  color: var(--text-main);
  text-decoration: none;
}

.ec-name a:hover {
  color: var(--accent-vermilion);
}

.ec-desc {
  margin: 0 0 16px !important;
  font-size: 13.5px;
  line-height: 1.66;
  color: var(--text-secondary);
  flex: 1;
}

.ec-specs {
  margin: 0 0 18px;
  padding: 12px 0;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ec-specs > div {
  display: grid;
  grid-template-columns: 70px minmax(0, 1fr);
  gap: 8px;
  font-size: 12.5px;
}

.ec-specs dt {
  color: var(--text-muted);
  font-weight: 700;
}

.ec-specs dd {
  margin: 0;
  color: var(--text-main);
}

.ec-actions {
  display: flex;
  gap: 10px;
}

.ec-btn {
  flex: 1;
  padding: 9px 12px;
  font-size: 13px;
}
</style>
