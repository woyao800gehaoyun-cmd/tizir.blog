<script setup lang="ts">
import { ref, computed } from 'vue'
import { visibleBrands, allPackages } from '@data/index'
import type { BrandProfile, PackageRecord } from '@data/types'

type FilterKey = 'all' | 'annual' | 'onetime' | 'low-monthly' | 'big-traffic'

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
  { key: 'all', label: '全部' },
  { key: 'annual', label: '百元年付' },
  { key: 'onetime', label: '不限时流量' },
  { key: 'low-monthly', label: '15–18元起步' },
  { key: 'big-traffic', label: '500G+ 大流量' }
]

function brandPkgs(brandId: string): PackageRecord[] {
  return allPackages.filter((p) => p.brandId === brandId && p.status !== 'archived')
}

function keyPackageLine(brand: BrandProfile): string {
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
  return items.join(' · ')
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
  <div class="clean-ranking" :data-list-id="props.initialListId">
    <div class="cr-bar">
      <div class="cr-tabs" role="tablist" aria-label="按套餐筛选">
        <button
          v-for="tab in filterTabs"
          :key="tab.key"
          type="button"
          role="tab"
          class="cr-tab"
          :aria-selected="activeFilter === tab.key"
          :class="{ active: activeFilter === tab.key }"
          @click="activeFilter = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>
      <button type="button" class="cr-sort" @click="sortAsc = !sortAsc">
        {{ sortAsc ? '顺排 1–6' : '倒排 6–1' }}
      </button>
    </div>

    <ol class="cr-list">
      <li v-for="brand in rows" :key="brand.id" class="cr-item">
        <div class="cr-num" :class="{ top: brand.ranking === 1 || brand.ranking === 2 }">
          {{ brand.ranking }}
        </div>
        <div class="cr-body">
          <div class="cr-head">
            <a :href="`/brands/${brand.slug}`" class="cr-name">{{ brand.name }}</a>
            <span v-if="brand.promotionCode" class="cr-code">优惠码 {{ brand.promotionCode }}</span>
            <span class="cr-route">{{ brand.routeTypes.join(' / ') }}</span>
          </div>
          <p class="cr-desc">{{ brand.description }}</p>
          <div class="cr-pkg">折前参考：{{ keyPackageLine(brand) }}</div>
        </div>
        <div class="cr-ops">
          <a
            v-if="brand.status === 'active' && brand.registerUrl"
            :href="brand.registerUrl"
            target="_blank"
            rel="noopener noreferrer nofollow"
            class="op-primary"
          >
            去官网 ↗
          </a>
          <a :href="`/brands/${brand.slug}`" class="op-link">看评测</a>
        </div>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.clean-ranking {
  border: 1px solid var(--line);
  border-radius: 6px;
  background-color: #ffffff;
  overflow: hidden;
}

.cr-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  background-color: var(--bg-muted);
  border-bottom: 1px solid var(--line);
}

.cr-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.cr-tab {
  padding: 4px 10px;
  border-radius: 4px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--ink-3);
  font-size: 13px;
  cursor: pointer;
}

.cr-tab:hover {
  color: var(--ink-1);
}

.cr-tab.active {
  background-color: #ffffff;
  border-color: var(--line-strong);
  color: var(--ink-1);
  font-weight: 600;
}

.cr-sort {
  border: none;
  background: transparent;
  color: var(--ink-3);
  font-size: 12.5px;
  cursor: pointer;
}

.cr-sort:hover {
  color: var(--link);
}

.cr-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.cr-item {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr) 92px;
  gap: 14px;
  align-items: start;
  padding: 16px 16px;
  border-bottom: 1px solid var(--line);
}

.cr-item:last-child {
  border-bottom: none;
}

.cr-item:hover {
  background-color: #fafbfc;
}

.cr-num {
  width: 26px;
  height: 26px;
  border-radius: 5px;
  background-color: var(--bg-muted);
  color: var(--ink-3);
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 2px;
}

.cr-num.top {
  background-color: var(--ink-1);
  color: #ffffff;
}

.cr-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 5px;
}

.cr-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--ink-1);
  text-decoration: none;
}

.cr-name:hover {
  color: var(--link);
}

.cr-code {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent-red);
  background-color: #fef2f2;
  padding: 1px 6px;
  border-radius: 3px;
}

.cr-route {
  font-size: 12px;
  color: var(--ink-4);
}

.cr-desc {
  margin: 0 0 6px !important;
  font-size: 14px;
  line-height: 1.65;
  color: var(--ink-2);
}

.cr-pkg {
  font-size: 12.5px;
  color: var(--ink-3);
}

.cr-ops {
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-align: center;
}

.op-primary {
  display: block;
  padding: 6px 8px;
  border-radius: 4px;
  background-color: var(--link);
  color: #ffffff !important;
  font-size: 12.5px;
  font-weight: 600;
  text-decoration: none !important;
}

.op-primary:hover {
  background-color: var(--link-hover);
}

.op-link {
  display: block;
  padding: 5px 8px;
  border-radius: 4px;
  border: 1px solid var(--line-strong);
  color: var(--ink-2) !important;
  font-size: 12.5px;
  text-decoration: none !important;
}

.op-link:hover {
  border-color: var(--ink-1);
  color: var(--ink-1) !important;
}

@media (max-width: 640px) {
  .cr-item {
    grid-template-columns: 28px minmax(0, 1fr);
  }
  .cr-ops {
    grid-column: 1 / -1;
    flex-direction: row;
  }
  .op-primary,
  .op-link {
    flex: 1;
  }
}
</style>
