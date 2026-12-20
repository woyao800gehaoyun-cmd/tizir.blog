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

const routeOptions = ['全部', '中转', 'BGP', 'IEPL', 'IPLC', '直连']
const protocolOptions = ['全部', 'Shadowsocks', 'Trojan', 'VLESS', 'Hysteria2']

function pkgSummary(brandId: string): string {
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
      const hay = `${brand.name} ${brand.promotionCode} ${brand.description} ${brand.routeTypes.join(' ')}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    if (selectedRoute.value !== '全部' && !brand.routeTypes.includes(selectedRoute.value)) return false
    if (selectedProtocol.value !== '全部' && !brand.protocols.includes(selectedProtocol.value)) return false
    if (selectedClient.value !== '全部' && !brand.clients.includes(selectedClient.value)) return false
    return true
  })
})

function resetFilters() {
  searchQuery.value = ''
  selectedRoute.value = '全部'
  selectedProtocol.value = '全部'
  selectedClient.value = '全部'
}
</script>

<template>
  <div class="clean-explorer">
    <div class="ce-bar">
      <label for="brand-quick-search" class="sr-only">搜索品牌</label>
      <input
        id="brand-quick-search"
        v-model="searchQuery"
        type="search"
        class="ce-input"
        placeholder="搜品牌名或优惠码（如 光年梯 / GNT80）…"
      />
      <select v-model="selectedRoute" class="ce-select" aria-label="按线路筛选">
        <option v-for="r in routeOptions" :key="r" :value="r">线路：{{ r }}</option>
      </select>
      <select v-model="selectedProtocol" class="ce-select" aria-label="按协议筛选">
        <option v-for="p in protocolOptions" :key="p" :value="p">协议：{{ p }}</option>
      </select>
      <button type="button" class="ce-reset" @click="resetFilters">重置</button>
    </div>

    <div class="ce-grid">
      <div v-for="brand in filteredBrands" :key="brand.id" class="ce-row">
        <div class="ce-top">
          <a :href="`/brands/${brand.slug}`" class="ce-title">{{ brand.ranking }}. {{ brand.name }}</a>
          <span v-if="brand.promotionCode" class="ce-code">{{ brand.promotionCode }}</span>
        </div>
        <p class="ce-desc">{{ brand.description }}</p>
        <div class="ce-meta">
          <span>{{ pkgSummary(brand.id) }}</span>
        </div>
        <div class="ce-links">
          <a :href="`/brands/${brand.slug}`">完整评测</a>
          <a
            v-if="brand.registerUrl"
            :href="brand.registerUrl"
            target="_blank"
            rel="noopener noreferrer nofollow"
          >
            官网入口 ↗
          </a>
        </div>
      </div>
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

.ce-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.ce-input {
  flex: 1;
  min-width: 200px;
  height: 36px;
  padding: 0 12px;
  border: 1px solid var(--line-strong);
  border-radius: 5px;
  font-size: 13.5px;
  color: var(--ink-1);
  background-color: #ffffff;
}

.ce-select {
  height: 36px;
  padding: 0 10px;
  border: 1px solid var(--line-strong);
  border-radius: 5px;
  font-size: 13px;
  color: var(--ink-2);
  background-color: #ffffff;
}

.ce-reset {
  height: 36px;
  padding: 0 12px;
  border: 1px solid var(--line-strong);
  border-radius: 5px;
  background-color: var(--bg-muted);
  color: var(--ink-2);
  font-size: 13px;
  cursor: pointer;
}

.ce-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr));
  gap: 14px;
}

.ce-row {
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
}

.ce-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.ce-title {
  font-size: 15.5px;
  font-weight: 700;
  color: var(--ink-1);
  text-decoration: none;
}

.ce-title:hover {
  color: var(--link);
}

.ce-code {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent-red);
}

.ce-desc {
  margin: 0 0 10px !important;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--ink-2);
  flex: 1;
}

.ce-meta {
  font-size: 12px;
  color: var(--ink-3);
  margin-bottom: 10px;
}

.ce-links {
  display: flex;
  gap: 14px;
  font-size: 13px;
  font-weight: 600;
}

.ce-links a {
  color: var(--link);
  text-decoration: none;
}

.ce-links a:hover {
  text-decoration: underline;
}
</style>
