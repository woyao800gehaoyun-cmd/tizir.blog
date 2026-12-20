<script setup lang="ts">
import { ref, computed } from 'vue'
import { visibleBrands, allPackages } from '@data/index'
import type { BrandProfile, PackageRecord } from '@data/types'

type FilterKey = 'all' | 'annual' | 'onetime' | 'low-monthly' | 'big-traffic' | 'desktop' | 'mobile'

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

const filterTabs: Array<{ key: FilterKey; label: string }> = [
  { key: 'all', label: '全部综合榜' },
  { key: 'annual', label: '百元年付' },
  { key: 'onetime', label: '不限时流量包' },
  { key: 'low-monthly', label: '15–18元起步' },
  { key: 'big-traffic', label: '500G–1.2T 大流量' },
  { key: 'desktop', label: 'Win / Mac / Linux' },
  { key: 'mobile', label: 'iOS / Android' }
]

function brandPkgs(brandId: string): PackageRecord[] {
  return allPackages.filter((p) => p.brandId === brandId && p.status !== 'archived')
}

function keyPackageHighlight(brand: BrandProfile): string {
  const pkgs = brandPkgs(brand.id)
  if (!pkgs.length) return '待核实'
  const annual = pkgs.find((p) => p.billingCycle === 'annual')
  const onetime = pkgs.find((p) => p.billingCycle === 'onetime')
  const entry = pkgs
    .filter((p) => p.billingCycle === 'monthly' && p.priceCny !== null)
    .sort((a, b) => (a.priceCny ?? 9999) - (b.priceCny ?? 9999))[0]

  const items: string[] = []
  if (annual) items.push(`年付 ¥${annual.priceCny}（月${annual.trafficGb}G）`)
  if (onetime) items.push(`不限时 ¥${onetime.priceCny}/${onetime.trafficGb}G`)
  if (entry) items.push(`月付 ¥${entry.priceCny}/${entry.trafficGb}G 起`)
  return items.join(' ｜ ')
}

const rows = computed(() => {
  const list = visibleBrands.filter((b) => {
    const pkgs = brandPkgs(b.id)
    switch (activeFilter.value) {
      case 'annual':
        return pkgs.some((p) => p.billingCycle === 'annual')
      case 'onetime':
        return pkgs.some((p) => p.billingCycle === 'onetime')
      case 'low-monthly':
        return pkgs.some((p) => p.billingCycle === 'monthly' && p.priceCny !== null && p.priceCny <= 18)
      case 'big-traffic':
        return pkgs.some((p) => p.billingCycle === 'monthly' && p.trafficGb !== null && p.trafficGb >= 500)
      case 'desktop':
        return b.clients.some((c) => /Clash|V2RayN|sing-box/i.test(c))
      case 'mobile':
        return b.clients.some((c) => /Shadowrocket|Stash|v2rayNG|FlClash/i.test(c))
      default:
        return true
    }
  })

  return [...list].sort((a, b) => {
    const ra = a.ranking ?? 999
    const rb = b.ranking ?? 999
    return sortAsc.value ? ra - rb : rb - ra
  })
})
</script>

<template>
  <div class="mp-ranking" :data-list-id="props.initialListId">
    <div class="rk-bar">
      <div class="rk-tabs" role="tablist" aria-label="排行榜条件筛选">
        <button
          v-for="tab in filterTabs"
          :key="tab.key"
          type="button"
          role="tab"
          class="rk-tab"
          :aria-selected="activeFilter === tab.key"
          :class="{ active: activeFilter === tab.key }"
          @click="activeFilter = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>

      <button type="button" class="rk-sort" @click="sortAsc = !sortAsc">
        {{ sortAsc ? '按排名 1→6' : '按排名 6→1' }}
      </button>
    </div>

    <div class="rk-meta">
      <span>当前展示 <strong>{{ rows.length }}</strong> / {{ visibleBrands.length }} 家已核实品牌</span>
      <span>站内报价均为打折前原价，结账页填写优惠码核验折扣</span>
    </div>

    <div v-if="rows.length === 0" class="rk-empty">
      当前筛选下暂无匹配品牌，可点击「全部综合榜」恢复展示。
    </div>

    <ol v-else class="rk-ledger">
      <li
        v-for="brand in rows"
        :key="brand.id"
        class="rk-row"
        :class="{ 'is-first': brand.ranking === 1, 'is-second': brand.ranking === 2 }"
      >
        <div class="rk-rank-col">
          <span class="rk-medal">{{ String(brand.ranking ?? 99).padStart(2, '0') }}</span>
          <span class="rk-rank-tag">
            {{ brand.ranking === 1 ? '年度首选' : brand.ranking === 2 ? '年度次选' : `第 ${brand.ranking} 名` }}
          </span>
        </div>

        <div class="rk-main-col">
          <div class="rk-title-line">
            <h3>
              <a :href="`/brands/${brand.slug}`">{{ brand.name }}</a>
            </h3>
            <span v-if="brand.promotionCode" class="mp-badge mp-badge-vermilion">
              优惠码：{{ brand.promotionCode }}
            </span>
            <span class="mp-badge mp-badge-teal">
              {{ brand.routeTypes.join(' / ') || '待核实' }}
            </span>
          </div>
          <p class="rk-desc">{{ brand.description }}</p>
          <div class="rk-pkg-line">
            <strong>核心套餐（折前）：</strong>{{ keyPackageHighlight(brand) }}
          </div>
        </div>

        <div class="rk-cta-col">
          <a
            v-if="brand.status === 'active' && brand.registerUrl"
            :href="brand.registerUrl"
            target="_blank"
            rel="noopener noreferrer nofollow"
            class="mp-btn mp-btn-vermilion rk-btn"
          >
            前往官网 ↗
          </a>
          <a :href="`/brands/${brand.slug}`" class="mp-btn mp-btn-outline rk-btn">
            深度档案
          </a>
        </div>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.mp-ranking {
  background-color: var(--bg-surface);
  border-top: 2px solid var(--border-ink);
  border-bottom: 2px solid var(--border-ink);
}

.rk-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 14px 18px;
  background-color: var(--bg-subtle);
  border-bottom: 1px solid var(--border-strong);
}

.rk-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.rk-tab {
  padding: 6px 13px;
  border-radius: 3px;
  border: 1px solid var(--border-strong);
  background-color: var(--bg-surface);
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.16s ease;
}

.rk-tab:hover {
  border-color: var(--border-ink);
  color: var(--text-main);
}

.rk-tab.active {
  background-color: var(--bg-ink);
  border-color: var(--bg-ink);
  color: #fffdf9;
}

.rk-sort {
  padding: 6px 12px;
  border-radius: 3px;
  border: 1px solid var(--border-ink);
  background-color: transparent;
  color: var(--text-main);
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
}

.rk-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 18px;
  font-size: 12.5px;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
}

.rk-meta strong {
  color: var(--accent-vermilion);
}

.rk-empty {
  padding: 36px 20px;
  text-align: center;
  color: var(--text-secondary);
}

.rk-ledger {
  list-style: none;
  margin: 0;
  padding: 0;
}

.rk-row {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) 156px;
  gap: 20px;
  align-items: center;
  padding: 22px 20px;
  border-bottom: 1px solid var(--border);
  transition: background-color 0.16s ease;
}

.rk-row:last-child {
  border-bottom: none;
}

.rk-row:hover {
  background-color: rgba(236, 231, 220, 0.42);
}

.rk-rank-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.rk-medal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  font-family: var(--font-serif);
  font-size: 1.5rem;
  font-weight: 900;
  border: 2px solid var(--border-ink);
  color: var(--text-main);
  border-radius: 4px;
}

.rk-row.is-first .rk-medal {
  background-color: var(--accent-vermilion);
  border-color: var(--accent-vermilion);
  color: #fffdf9;
}

.rk-row.is-second .rk-medal {
  background-color: var(--accent-teal);
  border-color: var(--accent-teal);
  color: #fffdf9;
}

.rk-rank-tag {
  font-size: 11px;
  font-weight: 800;
  color: var(--text-muted);
}

.rk-row.is-first .rk-rank-tag {
  color: var(--accent-vermilion);
}

.rk-row.is-second .rk-rank-tag {
  color: var(--accent-teal);
}

.rk-title-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.rk-title-line h3 {
  font-family: var(--font-serif);
  margin: 0 !important;
  font-size: 1.32rem;
  font-weight: 900;
}

.rk-title-line a {
  color: var(--text-main);
  text-decoration: none;
}

.rk-title-line a:hover {
  color: var(--accent-vermilion);
}

.rk-desc {
  margin: 0 0 10px !important;
  font-size: 14px;
  line-height: 1.68;
  color: var(--text-secondary);
}

.rk-pkg-line {
  font-size: 13px;
  color: var(--text-main);
  padding: 7px 11px;
  background-color: var(--bg-main);
  border-left: 3px solid var(--accent-teal);
}

.rk-cta-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rk-btn {
  padding: 9px 14px;
  font-size: 13px;
}

@media (max-width: 820px) {
  .rk-row {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .rk-rank-col {
    flex-direction: row;
    justify-content: flex-start;
  }
  .rk-cta-col {
    flex-direction: row;
  }
  .rk-btn {
    flex: 1;
  }
}
</style>
