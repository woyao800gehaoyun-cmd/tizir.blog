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
  if (c === 'onetime') return '不限时（用完为止）'
  return c
}
</script>

<template>
  <div v-if="brand" class="mp-profile">
    <div class="pf-head">
      <div class="pf-top">
        <span class="mp-badge mp-badge-vermilion">综合榜单第 {{ brand.ranking }} 名</span>
        <span class="mp-badge mp-badge-teal">最近核实：{{ brand.lastVerified || '待核实' }}</span>
      </div>
      <p class="pf-summary">{{ brand.description }}</p>
      <div class="pf-cta">
        <a
          v-if="brand.status === 'active' && brand.registerUrl"
          :href="brand.registerUrl"
          target="_blank"
          rel="noopener noreferrer nofollow"
          class="mp-btn mp-btn-vermilion"
        >
          前往 {{ brand.name }} 官方入口 ↗
        </a>
        <button
          v-if="brand.promotionCode"
          type="button"
          class="mp-btn mp-btn-outline"
          @click="copyPromo(brand.promotionCode)"
        >
          {{ copiedCode ? `已复制优惠码 ${brand.promotionCode} ✓` : `复制专属优惠码：${brand.promotionCode}` }}
        </button>
      </div>
    </div>

    <dl class="pf-grid">
      <div>
        <dt>线路架构</dt>
        <dd>{{ brand.routeTypes.join(' / ') || '待核实' }}</dd>
      </div>
      <div>
        <dt>支持协议</dt>
        <dd>{{ brand.protocols.join(' / ') || '待核实' }}</dd>
      </div>
      <div>
        <dt>节点地区</dt>
        <dd>{{ brand.regions.join('、') || '待核实' }}</dd>
      </div>
      <div>
        <dt>客户端兼容</dt>
        <dd>{{ brand.clients.join('、') || '待核实' }}</dd>
      </div>
      <div>
        <dt>同时在线设备</dt>
        <dd>{{ brand.deviceLimit || '以官网说明为准' }}</dd>
      </div>
      <div>
        <dt>退款说明</dt>
        <dd>{{ brand.refundPolicy || '以官网条款为准' }}</dd>
      </div>
    </dl>

    <div class="pf-pkgs">
      <div class="pkg-bar">
        <strong>官方折前原价套餐明细</strong>
        <span v-if="brand.promotionCode">结算输入优惠码 <code>{{ brand.promotionCode }}</code> 享实时折扣</span>
      </div>
      <div class="pkg-wrap">
        <table>
          <thead>
            <tr>
              <th>套餐名称</th>
              <th>计费周期</th>
              <th>折前原价</th>
              <th>流量额度</th>
              <th>倍率与说明</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="pkg in packages" :key="pkg.id">
              <td><strong>{{ pkg.name }}</strong></td>
              <td>{{ cycleLabel(pkg.billingCycle) }}</td>
              <td class="price-cell">{{ pkg.priceCny !== null ? `¥${pkg.priceCny}` : '待核实' }}</td>
              <td>
                {{
                  pkg.trafficGb !== null
                    ? pkg.trafficGb >= 1024
                      ? `${(pkg.trafficGb / 1024).toFixed(pkg.trafficGb % 1024 === 0 ? 0 : 1)}T`
                      : `${pkg.trafficGb}G`
                    : '以官网实时公示为准'
                }}
              </td>
              <td>{{ pkg.multiplier }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mp-profile {
  margin: 22px 0 32px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-top: 4px solid var(--accent-vermilion);
}

.pf-head {
  padding: 22px;
  border-bottom: 1px solid var(--border);
}

.pf-top {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.pf-summary {
  margin: 0 0 18px !important;
  font-size: 14.5px;
  line-height: 1.75;
  color: var(--text-secondary);
}

.pf-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.pf-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr));
  margin: 0;
  border-bottom: 1px solid var(--border-strong);
}

.pf-grid > div {
  padding: 14px 16px;
  border-right: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  background-color: var(--bg-main);
}

.pf-grid dt {
  font-size: 11.5px;
  font-weight: 800;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.pf-grid dd {
  margin: 0;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-main);
}

.pkg-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  background-color: var(--bg-subtle);
  border-bottom: 1px solid var(--border-strong);
  font-size: 13px;
}

.pkg-wrap {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.pkg-wrap table {
  margin: 0 !important;
  border: none !important;
}

.price-cell {
  font-weight: 800;
  color: var(--accent-vermilion) !important;
}
</style>
