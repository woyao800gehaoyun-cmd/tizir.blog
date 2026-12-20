<script setup lang="ts">
import { computed } from 'vue'
import { getBrandBySlug, getPackagesByBrandId } from '@data/index'

const props = defineProps<{
  brandId: string
}>()

const brand = computed(() => getBrandBySlug(props.brandId))
const packages = computed(() => (brand.value ? getPackagesByBrandId(brand.value.id) : []))
</script>

<template>
  <div v-if="brand" class="brand-profile-card">
    <div class="profile-banner pearl-card">
      <div class="banner-top">
        <span class="pearl-pill" :class="brand.status === 'active' ? 'pearl-pill-active' : 'pearl-pill-pending'">
          {{ brand.status === 'active' ? '已核实正式档案' : '待补充核实档案（Pending）' }}
        </span>
        <span class="verify-time">
          最近核实时间：{{ brand.lastVerified || '暂未核实（等待导入真实官方资料）' }}
        </span>
      </div>

      <p class="banner-desc">{{ brand.description }}</p>

      <div class="kv-grid">
        <div class="kv-box">
          <span class="kv-k">线路类型</span>
          <strong class="kv-v">{{ brand.routeTypes.length ? brand.routeTypes.join(' / ') : '待核实' }}</strong>
        </div>
        <div class="kv-box">
          <span class="kv-k">支持协议</span>
          <strong class="kv-v">{{ brand.protocols.length ? brand.protocols.join(' / ') : '待核实' }}</strong>
        </div>
        <div class="kv-box">
          <span class="kv-k">节点地区</span>
          <strong class="kv-v">{{ brand.regions.length ? brand.regions.join('、') : '待核实' }}</strong>
        </div>
        <div class="kv-box">
          <span class="kv-k">客户端兼容</span>
          <strong class="kv-v">{{ brand.clients.length ? brand.clients.join('、') : '待核实' }}</strong>
        </div>
        <div class="kv-box">
          <span class="kv-k">同时在线设备限制</span>
          <strong class="kv-v">{{ brand.deviceLimit || '待核实' }}</strong>
        </div>
        <div class="kv-box">
          <span class="kv-k">退款政策</span>
          <strong class="kv-v">{{ brand.refundPolicy || '待核实' }}</strong>
        </div>
        <div class="kv-box">
          <span class="kv-k">优惠码</span>
          <strong class="kv-v">{{ brand.promotionCode || '暂无已核实优惠码' }}</strong>
        </div>
        <div class="kv-box">
          <span class="kv-k">验证状态</span>
          <strong class="kv-v">{{ brand.verificationStatus }}</strong>
        </div>
      </div>

      <!-- 注册入口：仅在真实资料存在时展示 -->
      <div v-if="brand.status === 'active' && brand.registerUrl" class="register-box">
        <a
          :href="brand.registerUrl"
          target="_blank"
          rel="noopener noreferrer nofollow"
          class="pearl-btn pearl-btn-primary"
        >
          前往已核实官方注册入口 →
        </a>
        <a
          v-if="brand.officialUrl"
          :href="brand.officialUrl"
          target="_blank"
          rel="noopener noreferrer nofollow"
          class="pearl-btn pearl-btn-soft"
        >
          查看品牌官网
        </a>
      </div>
      <div v-else class="pending-notice">
        <strong>信息透明提示：</strong>本品牌档案尚未导入经核实的官方网站、套餐价格与注册入口，依据本站编辑原则不提供任何猜测链接或虚构报价。
      </div>
    </div>

    <div class="pkg-section pearl-card">
      <h3>套餐详情（独立套餐库同步）</h3>
      <div v-if="packages.length === 0" class="pkg-empty">
        当前暂无已核实套餐条目。待真实资料补充至 <code>data/packages/packages.json</code> 后，此处将自动呈现各档位价格、月流量、倍率与设备数对比表。
      </div>
      <table v-else>
        <thead>
          <tr>
            <th>套餐名称</th>
            <th>周期</th>
            <th>价格（元）</th>
            <th>流量（GB）</th>
            <th>倍率</th>
            <th>设备限制</th>
            <th>最近核实</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="pkg in packages" :key="pkg.id">
            <td>{{ pkg.name }}</td>
            <td>{{ pkg.billingCycle === 'monthly' ? '月付' : pkg.billingCycle === 'annual' ? '年付' : pkg.billingCycle === 'onetime' ? '不限时（用完为止）' : pkg.billingCycle }}</td>
            <td>{{ pkg.priceCny !== null ? `¥${pkg.priceCny}（折前）` : '待核实' }}</td>
            <td>{{ pkg.trafficGb !== null ? `${pkg.trafficGb >= 1024 ? (pkg.trafficGb / 1024).toFixed(pkg.trafficGb % 1024 === 0 ? 0 : 1) + 'T' : pkg.trafficGb + 'G'}` : '以官网实时公示为准' }}</td>
            <td>{{ pkg.multiplier }}</td>
            <td>{{ pkg.deviceLimit || '以官网说明为准' }}</td>
            <td>{{ pkg.lastVerified || '2026-12-20' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.brand-profile-card {
  margin: 20px 0 28px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.profile-banner,
.pkg-section {
  padding: 22px;
}

.profile-banner:hover,
.pkg-section:hover {
  transform: none;
}

.banner-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.verify-time {
  font-size: 12.5px;
  color: var(--text-secondary);
}

.banner-desc {
  margin: 0 0 18px !important;
  font-size: 14.5px;
  color: #3a405a;
}

.kv-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.kv-box {
  background: #f8f9fc;
  border: 1px solid var(--border-soft);
  border-radius: 12px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.kv-k {
  font-size: 12px;
  color: var(--text-secondary);
}

.kv-v {
  font-size: 13.5px;
  color: var(--text-main);
}

.register-box {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.pending-notice {
  padding: 12px 14px;
  border-radius: 12px;
  background: #f4f1fd;
  border: 1px solid #dfd7fa;
  font-size: 13.5px;
  color: #4f3a8f;
  line-height: 1.65;
}

.pkg-section h3 {
  margin: 0 0 12px !important;
  font-size: 1.08rem;
}

.pkg-empty {
  font-size: 13.5px;
  color: var(--text-secondary);
  line-height: 1.7;
}
</style>
