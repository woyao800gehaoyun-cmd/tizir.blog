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
const selectedStatus = ref<'全部' | 'active' | 'pending'>('全部')
const selectedRoute = ref(props.initialRoute)
const selectedProtocol = ref(props.initialProtocol)
const selectedClient = ref(props.initialClient)
const maxPrice = ref<number | null>(null)
const minTraffic = ref<number | null>(null)

const routeOptions = ['全部', '中转', 'BGP', '直连', 'IEPL', 'IPLC']
const protocolOptions = ['全部', 'Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC']
const clientOptions = ['全部', 'Clash Verge Rev', 'V2RayN', 'Shadowrocket', 'Stash', 'Quantumult X', 'v2rayNG', 'sing-box']

const filteredBrands = computed(() => {
  return visibleBrands.filter((brand) => {
    if (selectedStatus.value !== '全部' && brand.status !== selectedStatus.value) {
      return false
    }
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.trim().toLowerCase()
      const hay = `${brand.name} ${brand.slotLabel || ''} ${brand.description} ${brand.routeTypes.join(' ')} ${brand.protocols.join(' ')}`.toLowerCase()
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
      if (brandPkgs.length === 0) return false
      const matched = brandPkgs.some((p) => {
        const okPrice = maxPrice.value === null || (p.priceCny !== null && p.priceCny <= maxPrice.value)
        const okTraffic = minTraffic.value === null || (p.trafficGb !== null && p.trafficGb >= minTraffic.value)
        return okPrice && okTraffic
      })
      if (!matched) return false
    }
    return true
  })
})

function resetFilters() {
  searchQuery.value = ''
  selectedStatus.value = '全部'
  selectedRoute.value = '全部'
  selectedProtocol.value = '全部'
  selectedClient.value = '全部'
  maxPrice.value = null
  minTraffic.value = null
}

function statusText(status: string) {
  if (status === 'active') return '已核实收录'
  if (status === 'pending') return '待补充核实'
  return '已归档'
}
</script>

<template>
  <div class="brand-explorer">
    <div class="filter-panel pearl-card">
      <div class="filter-top">
        <div class="search-field">
          <label for="brand-quick-search" class="sr-only">搜索梯子品牌</label>
          <input
            id="brand-quick-search"
            v-model="searchQuery"
            type="search"
            placeholder="输入品牌名称、评估方向、线路或协议快速检索…"
            class="brand-input"
          />
        </div>
        <button type="button" class="reset-btn" @click="resetFilters">重置筛选</button>
      </div>

      <div class="filter-grid">
        <div class="filter-group">
          <span class="filter-label">档案状态</span>
          <div class="chip-row">
            <button
              v-for="st in (['全部', 'active', 'pending'] as const)"
              :key="st"
              type="button"
              class="filter-chip"
              :class="{ active: selectedStatus === st }"
              @click="selectedStatus = st"
            >
              {{ st === '全部' ? '全部档案' : st === 'active' ? '已核实' : '待补充核实' }}
            </button>
          </div>
        </div>

        <div class="filter-group">
          <span class="filter-label">按线路筛选</span>
          <div class="chip-row">
            <button
              v-for="r in routeOptions"
              :key="r"
              type="button"
              class="filter-chip"
              :class="{ active: selectedRoute === r }"
              @click="selectedRoute = r"
            >
              {{ r }}
            </button>
          </div>
        </div>

        <div class="filter-group">
          <span class="filter-label">按协议筛选</span>
          <div class="chip-row">
            <button
              v-for="p in protocolOptions"
              :key="p"
              type="button"
              class="filter-chip"
              :class="{ active: selectedProtocol === p }"
              @click="selectedProtocol = p"
            >
              {{ p }}
            </button>
          </div>
        </div>

        <div v-if="!compact" class="filter-group">
          <span class="filter-label">按客户端筛选</span>
          <div class="chip-row">
            <button
              v-for="c in clientOptions"
              :key="c"
              type="button"
              class="filter-chip"
              :class="{ active: selectedClient === c }"
              @click="selectedClient = c"
            >
              {{ c }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="!compact" class="range-row">
        <label class="range-item">
          <span>月付预算上限（元）：</span>
          <select v-model="maxPrice" class="range-select">
            <option :value="null">不限</option>
            <option :value="15">15 元以内</option>
            <option :value="30">30 元以内</option>
            <option :value="50">50 元以内</option>
          </select>
        </label>
        <label class="range-item">
          <span>最低月流量（GB）：</span>
          <select v-model="minTraffic" class="range-select">
            <option :value="null">不限</option>
            <option :value="100">100 GB 以上</option>
            <option :value="200">200 GB 以上</option>
            <option :value="500">500 GB 以上</option>
          </select>
        </label>
      </div>
    </div>

    <div class="result-meta">
      <span>共匹配 <strong>{{ filteredBrands.length }}</strong> 家品牌档案（数据库总容量无上限，支持随时扩展）</span>
      <a href="/brands/" class="meta-link">进入完整品牌数据库 →</a>
    </div>

    <div v-if="filteredBrands.length === 0" class="empty-state pearl-card">
      <p>当前筛选条件下暂无已核实的匹配品牌。</p>
      <p class="empty-sub">
        说明：初始六家品牌档案目前均处于待补充真实资料状态（线路、协议、套餐价格未填写前不参与凭空匹配）。你可以点击「重置筛选」浏览全部预建档案。
      </p>
      <button type="button" class="pearl-btn pearl-btn-soft" @click="resetFilters">恢复全部档案视图</button>
    </div>

    <div v-else class="brand-cards">
      <article v-for="brand in filteredBrands" :key="brand.id" class="brand-card pearl-card">
        <div class="brand-card-head">
          <span class="rank-num">#{{ brand.ranking ?? '—' }}</span>
          <span
            class="pearl-pill"
            :class="brand.status === 'active' ? 'pearl-pill-active' : 'pearl-pill-pending'"
          >
            {{ statusText(brand.status) }}
          </span>
        </div>
        <h3 class="brand-name">
          <a :href="`/brands/${brand.slug}`">{{ brand.name }}</a>
        </h3>
        <p v-if="brand.slotLabel" class="brand-slot">{{ brand.slotLabel }}</p>
        <p class="brand-desc">{{ brand.description }}</p>

        <div class="brand-specs">
          <div class="spec-item">
            <span class="spec-k">线路类型</span>
            <span class="spec-v">{{ brand.routeTypes.length ? brand.routeTypes.join(' / ') : '待核实' }}</span>
          </div>
          <div class="spec-item">
            <span class="spec-k">支持协议</span>
            <span class="spec-v">{{ brand.protocols.length ? brand.protocols.join(' / ') : '待核实' }}</span>
          </div>
          <div class="spec-item">
            <span class="spec-k">最近核实</span>
            <span class="spec-v">{{ brand.lastVerified || '等待导入真实资料' }}</span>
          </div>
        </div>

        <div class="brand-actions">
          <a :href="`/brands/${brand.slug}`" class="pearl-btn pearl-btn-soft card-btn">查看品牌档案</a>
          <a
            v-if="brand.status === 'active' && brand.registerUrl"
            :href="brand.registerUrl"
            target="_blank"
            rel="noopener noreferrer nofollow"
            class="pearl-btn pearl-btn-primary card-btn"
          >
            官网入口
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

.filter-panel {
  padding: 20px;
  margin-bottom: 18px;
}

.filter-panel:hover {
  transform: none;
}

.filter-top {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.search-field {
  flex: 1;
  min-width: 220px;
}

.brand-input {
  width: 100%;
  box-sizing: border-box;
  height: 42px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid var(--border-soft);
  background: #f8f9fc;
  color: var(--text-main);
  font-size: 14px;
}

.brand-input:focus {
  outline: none;
  border-color: var(--accent-blue);
  background: #ffffff;
}

.reset-btn {
  height: 42px;
  padding: 0 16px;
  border-radius: 12px;
  border: 1px solid var(--border-soft);
  background: #ffffff;
  color: var(--text-secondary);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
}

.reset-btn:hover {
  border-color: var(--accent-purple);
  color: var(--text-main);
}

.filter-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.filter-label {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text-secondary);
  min-width: 78px;
}

.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.filter-chip {
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--border-soft);
  background: #f8f9fc;
  color: var(--text-main);
  font-size: 12.5px;
  cursor: pointer;
  transition: all 0.18s ease;
}

.filter-chip.active {
  background: linear-gradient(135deg, var(--accent-blue), var(--accent-purple));
  color: #ffffff;
  border-color: transparent;
}

.range-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--border-soft);
}

.range-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-secondary);
}

.range-select {
  height: 34px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid var(--border-soft);
  background: #ffffff;
  color: var(--text-main);
}

.result-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.meta-link {
  color: #5a84e8;
  font-weight: 600;
  text-decoration: none;
}

.empty-state {
  padding: 32px 24px;
  text-align: center;
}

.empty-sub {
  font-size: 13.5px;
  color: var(--text-secondary);
  max-width: 620px;
  margin: 8px auto 18px;
}

.brand-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
  gap: 18px;
}

.brand-card {
  padding: 22px;
  display: flex;
  flex-direction: column;
}

.brand-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.rank-num {
  font-size: 13px;
  font-weight: 800;
  color: #5a84e8;
}

.brand-name {
  margin: 0 0 6px;
  font-size: 1.08rem;
  font-weight: 800;
  line-height: 1.35;
}

.brand-name a {
  color: var(--text-main);
  text-decoration: none;
}

.brand-name a:hover {
  color: #5a84e8;
}

.brand-slot {
  margin: 0 0 10px;
  font-size: 12.5px;
  font-weight: 600;
  color: #6b52b8;
}

.brand-desc {
  margin: 0 0 16px;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
  flex: 1;
}

.brand-specs {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 12px;
  border-radius: 12px;
  background: #f8f9fc;
  margin-bottom: 16px;
}

.spec-item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 12.5px;
}

.spec-k {
  color: var(--text-secondary);
}

.spec-v {
  color: var(--text-main);
  font-weight: 600;
  text-align: right;
}

.brand-actions {
  display: flex;
  gap: 10px;
}

.card-btn {
  flex: 1;
  padding: 9px 14px;
  font-size: 13px;
}
</style>
