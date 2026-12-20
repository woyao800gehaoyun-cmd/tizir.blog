<script setup lang="ts">
import { ref, computed } from 'vue'
import { visibleBrands, allPackages } from '@data/index'
import type { BrandProfile, PackageRecord } from '@data/types'

type FilterKey =
  | 'all'
  | 'monthly-low'
  | 'high-traffic'
  | 'annual'
  | 'onetime'
  | 'windows'
  | 'ios'
  | 'android'

const props = withDefaults(
  defineProps<{
    initialListId?: string
  }>(),
  {
    initialListId: 'ranking-2026-2027'
  }
)

const activeFilter = ref<FilterKey>('all')
const sortAsc = ref(true)

const filterButtons: Array<{ key: FilterKey; label: string }> = [
  { key: 'all', label: '综合推荐' },
  { key: 'monthly-low', label: '起步月付' },
  { key: 'high-traffic', label: '单月大流量' },
  { key: 'annual', label: '年付套餐' },
  { key: 'onetime', label: '不限时套餐' },
  { key: 'windows', label: 'Windows兼容' },
  { key: 'ios', label: 'iOS兼容' },
  { key: 'android', label: 'Android兼容' }
]

function getBrandPackages(brandId: string): PackageRecord[] {
  return allPackages.filter((p) => p.brandId === brandId && p.status !== 'archived')
}

function summarizePackage(brand: BrandProfile): string {
  const pkgs = getBrandPackages(brand.id)
  if (!pkgs.length) return '待核实'
  const monthly = pkgs
    .filter((p) => p.billingCycle === 'monthly' && p.priceCny !== null)
    .sort((a, b) => (a.priceCny ?? 9999) - (b.priceCny ?? 9999))
  const annual = pkgs.find((p) => p.billingCycle === 'annual')
  const onetime = pkgs.find((p) => p.billingCycle === 'onetime')
  const parts: string[] = []
  if (monthly[0]) {
    parts.push(`月付 ¥${monthly[0].priceCny}/${monthly[0].trafficGb ?? '?'}G 起`)
  }
  if (annual) {
    parts.push(`年付 ¥${annual.priceCny}（月${annual.trafficGb}G）`)
  }
  if (onetime) {
    parts.push(`不限时 ¥${onetime.priceCny}/${onetime.trafficGb}G`)
  }
  return parts.join(' · ')
}

function summarizeClients(brand: BrandProfile): string {
  if (!brand.clients.length) return '待核实'
  const hasWin = brand.clients.some((c) => /Clash|V2RayN|sing-box/i.test(c))
  const hasIos = brand.clients.some((c) => /Shadowrocket|Stash|Quantumult/i.test(c))
  const hasAnd = brand.clients.some((c) => /v2rayNG|FlClash|sing-box/i.test(c))
  const list: string[] = []
  if (hasWin) list.push('Win/Mac')
  if (hasIos) list.push('iOS')
  if (hasAnd) list.push('Android')
  return list.join(' / ') || brand.clients.slice(0, 3).join(' / ')
}

const filteredRows = computed(() => {
  const base = visibleBrands.filter((brand) => {
    const pkgs = getBrandPackages(brand.id)
    switch (activeFilter.value) {
      case 'monthly-low':
        return pkgs.some((p) => p.billingCycle === 'monthly' && p.priceCny !== null && p.priceCny <= 20)
      case 'high-traffic':
        return pkgs.some((p) => p.billingCycle === 'monthly' && p.trafficGb !== null && p.trafficGb >= 500)
      case 'annual':
        return pkgs.some((p) => p.billingCycle === 'annual')
      case 'onetime':
        return pkgs.some((p) => p.billingCycle === 'onetime')
      case 'windows':
        return brand.clients.some((c) => /Clash|V2RayN|sing-box/i.test(c))
      case 'ios':
        return brand.clients.some((c) => /Shadowrocket|Stash|Quantumult/i.test(c))
      case 'android':
        return brand.clients.some((c) => /v2rayNG|FlClash|sing-box/i.test(c))
      default:
        return true
    }
  })

  return [...base].sort((a, b) => {
    const ra = a.ranking ?? 999
    const rb = b.ranking ?? 999
    return sortAsc.value ? ra - rb : rb - ra
  })
})
</script>

<template>
  <div class="sa-ranking-dossier" :data-list-id="props.initialListId">
    <div class="dossier-toolbar">
      <div class="dossier-filters" role="tablist" aria-label="排行榜多维筛选">
        <button
          v-for="btn in filterButtons"
          :key="btn.key"
          type="button"
          role="tab"
          class="df-btn"
          :aria-selected="activeFilter === btn.key"
          :class="{ active: activeFilter === btn.key }"
          @click="activeFilter = btn.key"
        >
          {{ btn.label }}
        </button>
      </div>

      <button type="button" class="df-sort" @click="sortAsc = !sortAsc">
        {{ sortAsc ? 'RANK ASC ↑' : 'RANK DESC ↓' }}
      </button>
    </div>

    <div class="dossier-status-line">
      <span>MATCHED RECORDS: <strong>{{ filteredRows.length }}</strong> / {{ visibleBrands.length }}</span>
      <span>价格均标注折前原价 · 结算输入优惠码享实时折扣</span>
    </div>

    <div v-if="filteredRows.length === 0" class="dossier-empty">
      当前筛选条件下暂无匹配品牌，可切换「综合推荐」查看全部核实档案。
    </div>

    <!-- 桌面端专业数据档案表 -->
    <div v-else class="dossier-table-scroll">
      <table class="dossier-table">
        <thead>
          <tr>
            <th>排名</th>
            <th>品牌</th>
            <th>线路类型</th>
            <th>套餐结构（折前）</th>
            <th>客户端</th>
            <th>资料状态</th>
            <th>详情</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="brand in filteredRows"
            :key="brand.id"
            :class="{ 'is-top-rank': brand.ranking === 1 }"
          >
            <td class="col-rank">
              <span class="rank-code" :class="{ 'rank-first': brand.ranking === 1 }">
                {{ String(brand.ranking ?? 99).padStart(2, '0') }}
              </span>
            </td>
            <td class="col-brand">
              <a :href="`/brands/${brand.slug}`" class="brand-title-link">{{ brand.name }}</a>
              <span v-if="brand.promotionCode" class="promo-mono">CODE: {{ brand.promotionCode }}</span>
            </td>
            <td class="col-routes">
              <span class="mono-text">{{ brand.routeTypes.length ? brand.routeTypes.join(' / ') : '待核实' }}</span>
            </td>
            <td class="col-pkg">
              <span class="pkg-text">{{ summarizePackage(brand) }}</span>
            </td>
            <td class="col-clients">
              <span class="mono-text">{{ summarizeClients(brand) }}</span>
            </td>
            <td class="col-status">
              <span class="sa-tag" :class="brand.verificationStatus === 'verified' ? 'sa-tag-lime' : 'sa-tag-orange'">
                {{ brand.verificationStatus === 'verified' ? 'VERIFIED' : 'PENDING' }}
              </span>
              <span class="date-mini">{{ brand.lastVerified || '待核实' }}</span>
            </td>
            <td class="col-actions">
              <a :href="`/brands/${brand.slug}`" class="act-link">档案</a>
              <a
                v-if="brand.status === 'active' && brand.registerUrl"
                :href="brand.registerUrl"
                target="_blank"
                rel="noopener noreferrer nofollow"
                class="act-link act-official"
              >
                官网 ↗
              </a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.sa-ranking-dossier {
  border: 1px solid var(--border-strong);
  background-color: var(--bg-secondary);
}

.dossier-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px;
  background-color: var(--bg-main);
  border-bottom: 1px solid var(--border-strong);
}

.dossier-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.df-btn {
  padding: 6px 12px;
  background-color: transparent;
  border: 1px solid var(--border);
  border-radius: 2px;
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
}

.df-btn:hover {
  border-color: var(--border-strong);
  color: var(--text-main);
}

.df-btn.active {
  background-color: var(--accent-primary);
  color: #101210;
  border-color: var(--accent-primary);
}

.df-sort {
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 700;
  padding: 6px 11px;
  background-color: var(--bg-panel);
  border: 1px solid var(--border-strong);
  color: var(--text-main);
  cursor: pointer;
}

.df-sort:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.dossier-status-line {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 16px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
  background-color: var(--bg-panel);
}

.dossier-status-line strong {
  color: var(--accent-primary);
}

.dossier-empty {
  padding: 32px 16px;
  text-align: center;
  color: var(--text-secondary);
  font-size: 14px;
}

.dossier-table-scroll {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.dossier-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 780px;
  margin: 0 !important;
  display: table !important;
  background: transparent !important;
  border: none !important;
}

.dossier-table th {
  text-align: left;
  padding: 12px 14px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 700;
  color: var(--text-muted);
  background-color: var(--bg-secondary);
  border-bottom: 1px solid var(--border-strong);
  white-space: nowrap;
}

.dossier-table td {
  padding: 15px 14px;
  border-bottom: 1px solid var(--border);
  vertical-align: middle;
  font-size: 13.5px;
  color: var(--text-main);
}

.dossier-table tbody tr {
  transition: background-color 0.16s ease;
}

.dossier-table tbody tr:hover {
  background-color: var(--bg-elevated) !important;
}

.dossier-table tbody tr.is-top-rank td:first-child {
  box-shadow: inset 3px 0 0 var(--accent-primary);
}

.rank-code {
  font-family: var(--font-mono);
  font-size: 16px;
  font-weight: 800;
  color: var(--text-secondary);
}

.rank-first {
  color: var(--accent-primary);
}

.brand-title-link {
  display: block;
  font-weight: 800;
  font-size: 15px;
  color: var(--text-main);
  text-decoration: none;
}

.brand-title-link:hover {
  color: var(--accent-primary);
}

.promo-mono {
  display: inline-block;
  margin-top: 3px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--accent-primary);
}

.mono-text {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.pkg-text {
  font-size: 13px;
  color: #d6dad0;
  line-height: 1.5;
}

.date-mini {
  display: block;
  margin-top: 4px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--text-muted);
}

.col-actions {
  white-space: nowrap;
}

.act-link {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  padding: 5px 10px;
  border: 1px solid var(--border-strong);
  color: var(--text-main);
  text-decoration: none;
  margin-right: 6px;
}

.act-link:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.act-official {
  background-color: rgba(199, 243, 107, 0.12);
  border-color: rgba(199, 243, 107, 0.45);
  color: var(--accent-primary);
}

.act-official:hover {
  background-color: var(--accent-primary);
  color: #101210;
}
</style>
