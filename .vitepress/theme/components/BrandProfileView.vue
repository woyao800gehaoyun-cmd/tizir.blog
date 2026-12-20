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
  <div v-if="brand" class="sa-brand-dossier">
    <div class="dossier-header">
      <div class="dh-top">
        <span class="dh-id">DOSSIER // SA-{{ String(brand.ranking ?? 99).padStart(2, '0') }} · {{ brand.id.toUpperCase() }}</span>
        <span class="sa-tag" :class="brand.verificationStatus === 'verified' ? 'sa-tag-lime' : 'sa-tag-orange'">
          {{ brand.verificationStatus === 'verified' ? '已核实档案 · VERIFIED' : '待核实 · PENDING' }}
        </span>
      </div>

      <p class="dh-summary">{{ brand.description }}</p>

      <div class="dh-actions">
        <a
          v-if="brand.status === 'active' && brand.registerUrl"
          :href="brand.registerUrl"
          target="_blank"
          rel="noopener noreferrer nofollow"
          class="sa-btn sa-btn-primary"
        >
          前往 {{ brand.name }} 官方入口 ↗
        </a>
        <button
          v-if="brand.promotionCode"
          type="button"
          class="sa-btn sa-btn-ghost"
          @click="copyPromo(brand.promotionCode)"
        >
          {{ copiedCode ? `已复制优惠码 ${brand.promotionCode} ✓` : `复制专属优惠码：${brand.promotionCode}` }}
        </button>
      </div>
    </div>

    <!-- 瑞士网格参数矩阵 -->
    <dl class="spec-matrix">
      <div>
        <dt>综合排名</dt>
        <dd class="accent-val">#{{ String(brand.ranking ?? 99).padStart(2, '0') }}</dd>
      </div>
      <div>
        <dt>线路架构</dt>
        <dd>{{ brand.routeTypes.length ? brand.routeTypes.join(' / ') : '待核实' }}</dd>
      </div>
      <div>
        <dt>协议支持</dt>
        <dd>{{ brand.protocols.length ? brand.protocols.join(' / ') : '待核实' }}</dd>
      </div>
      <div>
        <dt>节点地区</dt>
        <dd>{{ brand.regions.length ? brand.regions.join('、') : '待核实' }}</dd>
      </div>
      <div>
        <dt>客户端兼容</dt>
        <dd>{{ brand.clients.length ? brand.clients.join('、') : '待核实' }}</dd>
      </div>
      <div>
        <dt>设备限制</dt>
        <dd>{{ brand.deviceLimit || '待核实' }}</dd>
      </div>
      <div>
        <dt>退款说明</dt>
        <dd>{{ brand.refundPolicy || '待核实' }}</dd>
      </div>
      <div>
        <dt>最后核实</dt>
        <dd class="mono-val">{{ brand.lastVerified || '待核实' }}</dd>
      </div>
    </dl>

    <!-- 独立套餐库同步表 -->
    <div class="pkg-ledger">
      <div class="pkg-head">
        <span>PACKAGE LEDGER // 折前原价套餐明细</span>
        <span v-if="brand.promotionCode">结算输入 <code>{{ brand.promotionCode }}</code> 核验实时折扣</span>
      </div>
      <div v-if="packages.length === 0" class="pkg-empty">
        当前暂无已核实套餐条目（待补充）。
      </div>
      <div v-else class="pkg-scroll">
        <table>
          <thead>
            <tr>
              <th>套餐名称</th>
              <th>计费周期</th>
              <th>折前原价</th>
              <th>流量额度</th>
              <th>倍率与说明</th>
              <th>核实日期</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="pkg in packages" :key="pkg.id">
              <td><strong>{{ pkg.name }}</strong></td>
              <td>{{ cycleLabel(pkg.billingCycle) }}</td>
              <td class="mono-val accent-val">{{ pkg.priceCny !== null ? `¥${pkg.priceCny}` : '待核实' }}</td>
              <td class="mono-val">
                {{
                  pkg.trafficGb !== null
                    ? pkg.trafficGb >= 1024
                      ? `${(pkg.trafficGb / 1024).toFixed(pkg.trafficGb % 1024 === 0 ? 0 : 1)}T`
                      : `${pkg.trafficGb}G`
                    : '以官网实时公示为准'
                }}
              </td>
              <td>{{ pkg.multiplier }}</td>
              <td class="mono-val">{{ pkg.lastVerified || '待核实' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sa-brand-dossier {
  margin: 22px 0 32px;
  border: 1px solid var(--border-strong);
  background-color: var(--bg-secondary);
}

.dossier-header {
  padding: 22px;
  border-bottom: 1px solid var(--border-strong);
}

.dh-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}

.dh-id {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent-primary);
  font-weight: 700;
}

.dh-summary {
  margin: 0 0 18px !important;
  font-size: 14.5px;
  line-height: 1.72;
  color: #d6dad0;
}

.dh-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.spec-matrix {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr));
  margin: 0;
  border-bottom: 1px solid var(--border-strong);
}

.spec-matrix > div {
  padding: 14px 16px;
  border-right: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  background-color: var(--bg-main);
}

.spec-matrix dt {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.spec-matrix dd {
  margin: 0;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-main);
  line-height: 1.5;
}

.accent-val {
  color: var(--accent-primary) !important;
}

.mono-val {
  font-family: var(--font-mono);
}

.pkg-ledger {
  background-color: var(--bg-secondary);
}

.pkg-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background-color: var(--bg-panel);
  border-bottom: 1px solid var(--border-strong);
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-secondary);
}

.pkg-empty {
  padding: 20px;
  font-size: 13.5px;
  color: var(--text-muted);
}

.pkg-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.pkg-scroll table {
  margin: 0 !important;
  border: none !important;
}
</style>
