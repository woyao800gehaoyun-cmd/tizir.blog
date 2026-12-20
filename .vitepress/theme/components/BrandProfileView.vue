<script setup lang="ts">
import { ref, computed } from 'vue'
import { getBrandBySlug, getPackagesByBrandId } from '@data/index'

const props = defineProps<{
  brandId: string
}>()

const brand = computed(() => getBrandBySlug(props.brandId))
const packages = computed(() => (brand.value ? getPackagesByBrandId(brand.value.id) : []))
const copiedCode = ref(false)

async function copyPromo(code: string) {
  try {
    await navigator.clipboard.writeText(code)
    copiedCode.value = true
    setTimeout(() => (copiedCode.value = false), 2000)
  } catch {
    copiedCode.value = false
  }
}

function cycleLabel(c: string): string {
  if (c === 'monthly') return '月付'
  if (c === 'annual') return '年付'
  if (c === 'onetime') return '不限时'
  return c
}
</script>

<template>
  <div v-if="brand" class="clean-profile">
    <div class="cp-head">
      <div>
        <div class="cp-title">
          <strong>{{ brand.name }}</strong>
          <span class="cp-rank">综合第 {{ brand.ranking }} 名</span>
          <span class="cp-date">核实于 {{ brand.lastVerified }}</span>
        </div>
        <p class="cp-sub">{{ brand.description }}</p>
      </div>
      <div class="cp-actions">
        <a
          v-if="brand.registerUrl"
          :href="brand.registerUrl"
          target="_blank"
          rel="noopener noreferrer nofollow"
          class="cp-btn-main"
        >
          前往官网 ↗
        </a>
        <button
          v-if="brand.promotionCode"
          type="button"
          class="cp-btn-code"
          @click="copyPromo(brand.promotionCode)"
        >
          {{ copiedCode ? `已复制 ${brand.promotionCode}` : `优惠码：${brand.promotionCode}` }}
        </button>
      </div>
    </div>

    <div class="cp-specs">
      <span><strong>线路：</strong>{{ brand.routeTypes.join(' / ') }}</span>
      <span><strong>协议：</strong>{{ brand.protocols.join(' / ') }}</span>
      <span><strong>地区：</strong>{{ brand.regions.join('、') }}</span>
    </div>

    <div v-if="packages.length" class="cp-table-wrap">
      <table>
        <thead>
          <tr>
            <th>套餐</th>
            <th>周期</th>
            <th>折前原价</th>
            <th>流量</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="pkg in packages" :key="pkg.id">
            <td>{{ pkg.name }}</td>
            <td>{{ cycleLabel(pkg.billingCycle) }}</td>
            <td><strong>{{ pkg.priceCny !== null ? `¥${pkg.priceCny}` : '见官网' }}</strong></td>
            <td>
              {{
                pkg.trafficGb !== null
                  ? pkg.trafficGb >= 1024
                    ? `${(pkg.trafficGb / 1024).toFixed(pkg.trafficGb % 1024 === 0 ? 0 : 1)}T`
                    : `${pkg.trafficGb}G`
                  : '见官网实时公示'
              }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.clean-profile {
  margin: 18px 0 28px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background-color: var(--bg-muted);
  padding: 18px;
}

.cp-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 12px;
}

.cp-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-size: 16px;
}

.cp-rank {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-1);
  background-color: #e5e7eb;
  padding: 2px 8px;
  border-radius: 4px;
}

.cp-date {
  font-size: 12px;
  color: var(--ink-3);
}

.cp-sub {
  margin: 6px 0 0 !important;
  font-size: 13.5px;
  color: var(--ink-2);
  max-width: 540px;
}

.cp-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cp-btn-main {
  padding: 7px 14px;
  border-radius: 5px;
  background-color: var(--link);
  color: #ffffff !important;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none !important;
}

.cp-btn-code {
  padding: 7px 12px;
  border-radius: 5px;
  border: 1px solid var(--line-strong);
  background-color: #ffffff;
  color: var(--accent-red);
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.cp-specs {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 13px;
  color: var(--ink-2);
  padding: 10px 0;
  border-top: 1px solid var(--line);
}

.cp-table-wrap {
  margin-top: 10px;
  overflow-x: auto;
}

.cp-table-wrap table {
  margin: 0 !important;
  background-color: #ffffff;
}
</style>
