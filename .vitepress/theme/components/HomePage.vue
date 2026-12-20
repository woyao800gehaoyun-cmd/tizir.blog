<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import SignalHero from './SignalHero.vue'
import RankingBoard from './RankingBoard.vue'
import BrandExplorer from './BrandExplorer.vue'
import RouteDiagram from './RouteDiagram.vue'
import { visibleBrands, allPackages, getClientsByPlatform } from '@data/index'

const activePlatform = ref<'Windows' | 'macOS' | 'Android' | 'iOS' | 'Linux'>('Windows')
const openFaq = ref<number | null>(0)

const platforms: Array<{
  os: 'Windows' | 'macOS' | 'Android' | 'iOS' | 'Linux'
  code: string
  url: string
  note: string
}> = [
  { os: 'Windows', code: 'OS-01', url: '/clients/windows/', note: '主力推荐 Clash Verge Rev / v2rayN，含 TUN 虚拟网卡与 WSL2 代理排障。' },
  { os: 'macOS', code: 'OS-02', url: '/clients/macos/', note: '适配 Apple Silicon 与 Intel Mac，涵盖 Clash Verge Rev Mac / Stash / sing-box。' },
  { os: 'Android', code: 'OS-03', url: '/clients/android/', note: '主力 v2rayNG / FlClash，覆盖国产 ROM 杀后台保活与分应用代理。' },
  { os: 'iOS', code: 'OS-04', url: '/clients/ios/', note: '详解 Shadowrocket 小火箭 / Quantumult X / Stash 订阅导入与分流。' },
  { os: 'Linux', code: 'OS-05', url: '/clients/linux/', note: '覆盖 Ubuntu 桌面、Mihomo 命令行、sing-box 与 systemd 守护部署。' }
]

const reviewReports = [
  { code: 'REV-01', title: '2026—2027 梯子深度测评总览：六大核实品牌实测复盘', desc: '不唯单价与流量数字论，拆解光年梯第一、极连云第二的稳定、线路与客服处理效率。', url: '/reviews/' },
  { code: 'REV-02', title: '单品牌逐家深度拆解：六步验货法与真实底细', desc: '从晚高峰表现、跨网抖动到工单处理速度，逐一核对六家核心优势与短板。', url: '/reviews/single-brand' },
  { code: 'REV-03', title: '六大梯子同台横向对比：三网适配与主备组合', desc: '同时间、同宽带下的晚高峰对比与四套“主力+备用”低成本搭配方案。', url: '/reviews/horizontal' },
  { code: 'REV-04', title: '长期使用稳定性深度复盘：用满半年到一年谁扛得住', desc: '拆解 3—12 个月链路衰减规律、止损预警信号与跨年续费策略。', url: '/reviews/long-term' },
  { code: 'REV-05', title: '六家梯子套餐结构与真实账单拆解', desc: '算清折前原价、优惠码折扣、倍率规则与隐性续费成本。', url: '/reviews/package-analysis' }
]

const protocolRows = [
  { code: 'PROTO-01', name: 'Shadowsocks / SS2022', transport: 'TCP / UDP', status: '现役主力', useCase: '专线与中转场景下开销最低、手机最省电', url: '/protocols/ss' },
  { code: 'PROTO-02', name: 'VLESS + XTLS Reality', transport: 'TCP / TLS 1.3', status: '现役推荐', useCase: '无冗余加密、借用大站指纹，抗特征识别强', url: '/protocols/vless-vs-vmess' },
  { code: 'PROTO-03', name: 'Trojan', transport: 'TCP / TLS', status: '现役成熟', useCase: '标准 443 端口 HTTPS 伪装，全平台兼容极广', url: '/protocols/trojan' },
  { code: 'PROTO-04', name: 'Hysteria2', transport: 'UDP / QUIC', status: '弱网加速', useCase: '高丢包跨国直连环境下吞吐强，需注意运营商 UDP QOS', url: '/protocols/hysteria2' },
  { code: 'PROTO-05', name: 'TUIC v5', transport: 'UDP / QUIC', status: '低延迟复用', useCase: '0-RTT 建连与原生 UDP 转发，温和 BBR 拥塞控制', url: '/protocols/tuic' },
  { code: 'PROTO-06', name: 'ShadowsocksR (SSR)', transport: 'TCP', status: '已停更（不推荐）', useCase: '2017 年起停止维护，仅作历史迁移参考', url: '/protocols/ssr' }
]

const ipArticles = [
  { code: 'IP-01', title: '原生 IP、家宽 IP、住宅 IP 区别全面解析', desc: '厘清地理归属、WHOIS 广播段、ASN 属性与真实业务风控差异，拆穿营销话术。', url: '/routes/ip-types' },
  { code: 'IP-02', title: '机房 IP、原生 IP 与静态住宅 ISP IP 对比', desc: '对比 IDC 机房段、双 ISP 节点与家庭宽带在不同服务场景中的实际表现。', url: '/routes/native-vs-residential-ip' },
  { code: 'IP-03', title: '如何自行查验节点 IP 类型与欺诈分', desc: '不轻信商家标注，用 ASN、RIR 记录与路由追踪工具完成可复核自检。', url: '/knowledge/ip-check' }
]

const guideSteps = [
  { step: '01', title: '先定预算与用量', desc: '按 50G/100G/200G/500G 分清自己真实月耗，避免买大包浪费。', url: '/guides/how-to-choose' },
  { step: '02', title: '月付试水或百元年付', desc: '新手优先月付试错，或直接看光年梯 89 元 / 极连云 96 元小包。', url: '/guides/how-to-buy' },
  { step: '03', title: '核对优惠码与倍率', desc: '下单前填优惠码并确认节点倍率与设备上限。', url: '/guides/traffic-multiplier' },
  { step: '04', title: '下载正版活跃客户端', desc: '避开已停更的 Clash for Windows，选用 Verge Rev / 小火箭 / v2rayNG。', url: '/guides/beginner-tutorial' },
  { step: '05', title: '导入订阅并开分流', desc: '复制订阅地址导入客户端，切换规则模式并完成晚高峰测速。', url: '/guides/subscription-import' }
]

const latestResearch = [
  { date: '2026-12-20', cat: '年度榜单', title: '2026 梯子推荐：三网宽带适配与晚高峰实测选型', url: '/ranking/2026' },
  { date: '2026-12-20', cat: '年度前瞻', title: '2027 梯子推荐：长期主义运维、新协议与防跑路体检', url: '/ranking/2027' },
  { date: '2026-12-20', cat: '方案对比', title: '梯子月付与年付区别：现金流、试错成本与风险控制', url: '/comparison/monthly-vs-yearly' },
  { date: '2026-12-20', cat: '线路研究', title: '中转梯子与直连梯子区别：普通宽带日常怎么选', url: '/routes/transit-vs-direct' },
  { date: '2026-12-20', cat: '故障排查', title: '梯子晚高峰为什么会卡？国际出口拥塞排查与缓解', url: '/knowledge/peak-hour-lag' },
  { date: '2026-12-20', cat: '基础科普', title: '梯子和 VPN 有什么区别？传输原理与规则分流拆解', url: '/knowledge/ladder-vs-vpn' },
  { date: '2026-12-20', cat: '客户端对比', title: 'Clash Verge Rev 与 V2RayN 深度对比：Windows 怎么选', url: '/comparison/clash-vs-v2rayn' },
  { date: '2026-12-20', cat: '故障排查', title: '梯子订阅失效怎么办？更新失败、UA 拦截与格式排错', url: '/knowledge/subscription-expired' }
]

const homeFaqs = [
  {
    q: '2026—2027 梯子推荐总榜为什么把光年梯排第一、极连云排第二？',
    a: '排序没有只看单价或流量数字。站在真实消费者角度，决定长期体验的是四件事：晚高峰稳不稳、三网线路绕不绕、打开网页视频快不快、出问题时客服工单处理快不快。光年梯与极连云在这四项上整体最省心，加上光年梯主推 89 元/年（每月 50G）与 89 元 200G 不限时，极连云首推 96 元/年（每月 60G），实用度最高。'
  },
  {
    q: '站内标注的套餐价格是折前还是折后？优惠码怎么用？',
    a: '全部套餐表与对比矩阵均标注打折前官方原价。六家核实优惠码分别为：光年梯 GNT80、极连云 JLY888、快狸 kl888、速界 sujie888、边缘节点 xk808、可信云 kxy80，结算页填入即可核验实时折后价。'
  },
  {
    q: '预算在 100 元以内，轻度查阅资料或当备用线选哪家？',
    a: '优先看光年梯 89 元/年（每月 50G）限时年付小包、光年梯 89 元 200G 不限时流量包（用完为止），以及极连云 96 元/年（每月 60G）限时年付套餐；如偏好按月试水，快狸、速界、可信云均有 15 元/月起步小包。'
  },
  {
    q: 'Clash for Windows 和 ClashX 还能继续用吗？',
    a: '不建议。Clash for Windows 与 ClashX 均已停止维护，继续使用存在安全隐患且无法兼容部分新协议。桌面端建议直接迁移至开源活跃的 Clash Verge Rev、v2rayN 或 sing-box。'
  },
  {
    q: '品牌数据库以后会继续扩展吗？为什么不是写死六家？',
    a: '数据库底层采用独立 JSON 档案动态加载架构，支持随时新增第 7 家及以上品牌，也支持将表现下滑的服务商归档下架，确保榜单长期真实可维护。'
  }
]

// 动态构建套餐对比矩阵（读取真实 packages.json，按品牌汇总）
const packageComparisonRows = computed(() => {
  return visibleBrands.map((brand) => {
    const pkgs = allPackages.filter((p) => p.brandId === brand.id && p.status !== 'archived')
    const monthly = pkgs
      .filter((p) => p.billingCycle === 'monthly' && p.priceCny !== null)
      .sort((a, b) => (a.priceCny ?? 9999) - (b.priceCny ?? 9999))
    const annual = pkgs.find((p) => p.billingCycle === 'annual')
    const onetime = pkgs.find((p) => p.billingCycle === 'onetime')
    const maxTraffic = pkgs
      .filter((p) => p.billingCycle === 'monthly' && p.trafficGb !== null)
      .sort((a, b) => (b.trafficGb ?? 0) - (a.trafficGb ?? 0))[0]

    return {
      brand,
      entryMonthly: monthly[0] ? `¥${monthly[0].priceCny} / ${monthly[0].trafficGb}G` : '—',
      annualPkg: annual ? `¥${annual.priceCny}/年（月${annual.trafficGb}G）` : '暂无主打',
      onetimePkg: onetime ? `¥${onetime.priceCny} / ${onetime.trafficGb}G` : '暂无主打',
      topMonthly: maxTraffic
        ? `¥${maxTraffic.priceCny} / ${maxTraffic.trafficGb! >= 1024 ? (maxTraffic.trafficGb! / 1024).toFixed(maxTraffic.trafficGb! % 1024 === 0 ? 0 : 1) + 'T' : maxTraffic.trafficGb + 'G'}`
        : '以官网公示为准'
    }
  })
})

onMounted(() => {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const els = document.querySelectorAll('.sa-reveal')
  if (reduced) {
    els.forEach((el) => el.classList.add('is-visible'))
    return
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          io.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.06 }
  )
  els.forEach((el) => io.observe(el))
})
</script>

<template>
  <div class="sa-home">
    <!-- 00. SIGNAL ARCHIVE 全宽不对称编辑部首屏 -->
    <SignalHero />

    <!-- 01. 推荐总榜（专业暗色数据档案表） -->
    <section id="ranking-dossier" class="sa-section">
      <div class="sa-wrap">
        <div class="sa-head">
          <div>
            <span class="sa-kicker">SECTION 01 // RANKING DOSSIER</span>
            <h2 class="sa-title">2026—2027 梯子推荐总榜</h2>
            <p class="sa-desc">
              基于可核实的品牌资料、套餐规则、线路说明、晚高峰速度与客服处理效率建立的推荐参考。
            </p>
          </div>
          <a href="/ranking/" class="sa-btn sa-btn-ghost">查看完整总榜与评选标准 →</a>
        </div>
        <RankingBoard />
      </div>
    </section>

    <!-- 02. 梯子品牌档案（瑞士网格研究档案库） -->
    <section id="brand-archive" class="sa-section sa-section-alt">
      <div class="sa-wrap">
        <div class="sa-head">
          <div>
            <span class="sa-kicker">SECTION 02 // BRAND ARCHIVE</span>
            <h2 class="sa-title">梯子品牌研究档案库</h2>
            <p class="sa-desc">
              按独立 JSON 档案动态维护，支持按品牌名、优惠码、线路、协议、客户端与预算实时检索。
            </p>
          </div>
          <a href="/brands/" class="sa-btn sa-btn-ghost">进入完整品牌档案库 →</a>
        </div>
        <BrandExplorer :compact="false" />
      </div>
    </section>

    <!-- 03. 深度测评（编辑部不对称主副栏目录） -->
    <section class="sa-section">
      <div class="sa-wrap sa-reveal">
        <div class="sa-head">
          <div>
            <span class="sa-kicker">SECTION 03 // FIELD REVIEWS</span>
            <h2 class="sa-title">深度测评与实测复盘</h2>
            <p class="sa-desc">
              拒绝软文话术，站在真实消费者视角拆解稳定性、晚高峰抗压、三网体验与工单售后。
            </p>
          </div>
          <a href="/reviews/" class="sa-btn sa-btn-ghost">阅读全部测评 →</a>
        </div>

        <div class="review-split">
          <a :href="reviewReports[0].url" class="review-lead">
            <span class="sa-tag sa-tag-lime">{{ reviewReports[0].code }} · FEATURE REPORT</span>
            <h3>{{ reviewReports[0].title }}</h3>
            <p>{{ reviewReports[0].desc }}</p>
            <span class="lead-arrow">OPEN FULL REPORT →</span>
          </a>

          <ol class="review-ledger">
            <li v-for="r in reviewReports.slice(1)" :key="r.code">
              <a :href="r.url" class="ledger-link">
                <span class="ledger-code">{{ r.code }}</span>
                <div class="ledger-copy">
                  <strong>{{ r.title }}</strong>
                  <span>{{ r.desc }}</span>
                </div>
                <span class="ledger-go">→</span>
              </a>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <!-- 04. 线路研究（交互式 SVG 结构示意图 + 专题入口） -->
    <section id="route-research" class="sa-section sa-section-alt">
      <div class="sa-wrap sa-reveal">
        <div class="sa-head">
          <div>
            <span class="sa-kicker">SECTION 04 // ROUTE ARCHITECTURE</span>
            <h2 class="sa-title">线路架构与传输拓扑研究</h2>
            <p class="sa-desc">
              看懂中转、BGP、直连、IEPL 与 IPLC 的物理传输层级差异，不再为“伪专线”营销词买单。
            </p>
          </div>
          <a href="/routes/" class="sa-btn sa-btn-ghost">进入线路研究专题 →</a>
        </div>

        <RouteDiagram initialTab="transit" />

        <div class="route-quick-bar">
          <a href="/routes/transit-vs-direct">对比：中转梯子 vs 直连梯子 →</a>
          <a href="/routes/bgp-vs-iepl">对比：BGP 线路 vs IEPL 专线 →</a>
          <a href="/routes/iepl-vs-iplc">对比：IEPL vs IPLC 专线差异 →</a>
        </div>
      </div>
    </section>

    <!-- 05. 客户端中心（平台目录 + 维护状态矩阵） -->
    <section id="client-hub" class="sa-section">
      <div class="sa-wrap sa-reveal">
        <div class="sa-head">
          <div>
            <span class="sa-kicker">SECTION 05 // CLIENT REGISTRY</span>
            <h2 class="sa-title">全平台客户端研究与维护状态</h2>
            <p class="sa-desc">
              按五大操作系统切换查看现役活跃软件与内核参数，明确标注已停止维护的历史软件。
            </p>
          </div>
          <a href="/clients/" class="sa-btn sa-btn-ghost">进入客户端总目录 →</a>
        </div>

        <div class="os-tabs" role="tablist" aria-label="客户端平台切换">
          <button
            v-for="p in platforms"
            :key="p.os"
            type="button"
            role="tab"
            class="os-tab"
            :aria-selected="activePlatform === p.os"
            :class="{ active: activePlatform === p.os }"
            @click="activePlatform = p.os"
          >
            <span class="os-code">{{ p.code }}</span>
            <span>{{ p.os }}</span>
          </button>
        </div>

        <div class="os-banner">
          <span>{{ platforms.find((x) => x.os === activePlatform)?.note }}</span>
          <a :href="platforms.find((x) => x.os === activePlatform)?.url">进入 {{ activePlatform }} 专区 →</a>
        </div>

        <div class="client-table-wrap">
          <table class="sa-data-table">
            <thead>
              <tr>
                <th>软件名称</th>
                <th>底层内核</th>
                <th>支持协议</th>
                <th>获取方式</th>
                <th>维护状态</th>
                <th>教程</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in getClientsByPlatform(activePlatform)" :key="c.id">
                <td><strong>{{ c.name }}</strong></td>
                <td class="sa-mono">{{ c.core }}</td>
                <td class="sa-mono">{{ c.protocols.slice(0, 4).join(' / ') }}</td>
                <td>{{ c.pricing }}</td>
                <td>
                  <span
                    class="sa-tag"
                    :class="c.maintenanceStatus === 'archived' ? 'sa-tag-orange' : 'sa-tag-lime'"
                  >
                    {{ c.maintenanceStatus === 'archived' ? '已停更 · 勿下载' : '活跃维护' }}
                  </span>
                </td>
                <td><a :href="c.docUrl" class="tbl-link">配置指南 →</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- 06. 协议档案（技术参数对比表） -->
    <section class="sa-section sa-section-alt">
      <div class="sa-wrap sa-reveal">
        <div class="sa-head">
          <div>
            <span class="sa-kicker">SECTION 06 // PROTOCOL SPEC</span>
            <h2 class="sa-title">代理协议技术档案</h2>
            <p class="sa-desc">
              系统对照 Shadowsocks、VLESS、Trojan、Hysteria2、TUIC 与已停更 SSR 的底层传输特性。
            </p>
          </div>
          <a href="/protocols/" class="sa-btn sa-btn-ghost">查看全部协议档案 →</a>
        </div>

        <div class="client-table-wrap">
          <table class="sa-data-table">
            <thead>
              <tr>
                <th>编号</th>
                <th>协议名称</th>
                <th>传输层</th>
                <th>现状</th>
                <th>真实适用场景</th>
                <th>档案</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="pr in protocolRows" :key="pr.code">
                <td class="sa-mono muted-cell">{{ pr.code }}</td>
                <td><strong>{{ pr.name }}</strong></td>
                <td class="sa-mono">{{ pr.transport }}</td>
                <td>
                  <span class="sa-tag" :class="pr.status.includes('停更') ? 'sa-tag-orange' : 'sa-tag-lime'">
                    {{ pr.status }}
                  </span>
                </td>
                <td>{{ pr.useCase }}</td>
                <td><a :href="pr.url" class="tbl-link">详解 →</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- 07. IP 类型知识（左侧荧光绿技术注释三栏） -->
    <section class="sa-section">
      <div class="sa-wrap sa-reveal">
        <div class="sa-head">
          <div>
            <span class="sa-kicker">SECTION 07 // IP INTELLIGENCE</span>
            <h2 class="sa-title">IP 类型与属性辨别专题</h2>
            <p class="sa-desc">
              拆解原生 IP、家宽住宅 IP、静态 ISP 与普通机房 IP 的真实归属核查方法。
            </p>
          </div>
        </div>

        <div class="ip-columns">
          <a v-for="ip in ipArticles" :key="ip.code" :href="ip.url" class="ip-col-item">
            <span class="ip-code">{{ ip.code }}</span>
            <h3>{{ ip.title }}</h3>
            <p>{{ ip.desc }}</p>
            <span class="ip-go">READ NOTE →</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 08. 套餐对比矩阵（动态读取 packages.json） -->
    <section id="package-matrix" class="sa-section sa-section-alt">
      <div class="sa-wrap sa-reveal">
        <div class="sa-head">
          <div>
            <span class="sa-kicker">SECTION 08 // PACKAGE MATRIX</span>
            <h2 class="sa-title">全品牌套餐价格与周期横向矩阵</h2>
            <p class="sa-desc">
              以下均为核实后的打折前原价，结算时输入各品牌专属优惠码可核验实时折后金额。
            </p>
          </div>
          <a href="/brands/packages" class="sa-btn sa-btn-ghost">查看完整 28 档明细 →</a>
        </div>

        <div class="client-table-wrap">
          <table class="sa-data-table">
            <thead>
              <tr>
                <th>排名</th>
                <th>品牌</th>
                <th>优惠码</th>
                <th>起步月付（折前）</th>
                <th>主打年付</th>
                <th>不限时流量包</th>
                <th>高阶月付档</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in packageComparisonRows" :key="row.brand.id">
                <td class="sa-mono">#{{ String(row.brand.ranking ?? 99).padStart(2, '0') }}</td>
                <td><a :href="`/brands/${row.brand.slug}`" class="tbl-brand">{{ row.brand.name }}</a></td>
                <td class="sa-mono lime-cell">{{ row.brand.promotionCode || '—' }}</td>
                <td class="sa-mono">{{ row.entryMonthly }}</td>
                <td>{{ row.annualPkg }}</td>
                <td>{{ row.onetimePkg }}</td>
                <td class="sa-mono">{{ row.topMonthly }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- 09. 新手使用指南（横向步骤时间轴） -->
    <section class="sa-section">
      <div class="sa-wrap sa-reveal">
        <div class="sa-head">
          <div>
            <span class="sa-kicker">SECTION 09 // ONBOARDING TIMELINE</span>
            <h2 class="sa-title">新手 5 步上手流程</h2>
            <p class="sa-desc">按顺序完成预算评估、选型下单、客户端安装与分流校验，避免首次踩坑。</p>
          </div>
          <a href="/guides/" class="sa-btn sa-btn-ghost">进入使用指南中心 →</a>
        </div>

        <ol class="timeline-row">
          <li v-for="st in guideSteps" :key="st.step">
            <a :href="st.url" class="tl-link">
              <span class="tl-num">{{ st.step }}</span>
              <h3>{{ st.title }}</h3>
              <p>{{ st.desc }}</p>
            </a>
          </li>
        </ol>
      </div>
    </section>

    <!-- 10. 高频问题（暗色细线手风琴） -->
    <section class="sa-section sa-section-alt">
      <div class="sa-wrap sa-reveal">
        <div class="sa-head">
          <div>
            <span class="sa-kicker">SECTION 10 // FREQUENT INQUIRIES</span>
            <h2 class="sa-title">高频问题快速核查</h2>
          </div>
          <a href="/faq/" class="sa-btn sa-btn-ghost">查看全部 FAQ →</a>
        </div>

        <div class="sa-faq-box">
          <div v-for="(item, idx) in homeFaqs" :key="idx" class="sa-faq-item">
            <button
              type="button"
              class="sa-faq-q"
              :aria-expanded="openFaq === idx"
              @click="openFaq = openFaq === idx ? null : idx"
            >
              <span class="fq-num">Q{{ String(idx + 1).padStart(2, '0') }}</span>
              <span class="fq-text">{{ item.q }}</span>
              <span class="fq-sign">{{ openFaq === idx ? '−' : '+' }}</span>
            </button>
            <div v-show="openFaq === idx" class="sa-faq-a">
              <p>{{ item.a }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 11. 最新研究文章（双栏索引清单） -->
    <section class="sa-section">
      <div class="sa-wrap sa-reveal">
        <div class="sa-head">
          <div>
            <span class="sa-kicker">SECTION 11 // LATEST DISPATCHES</span>
            <h2 class="sa-title">最新研究文章与排障手册</h2>
          </div>
          <a href="/knowledge/" class="sa-btn sa-btn-ghost">浏览全部技术知识库 →</a>
        </div>

        <ul class="dispatch-list">
          <li v-for="art in latestResearch" :key="art.url">
            <a :href="art.url" class="dispatch-row">
              <span class="dp-date">{{ art.date }}</span>
              <span class="sa-tag">{{ art.cat }}</span>
              <strong class="dp-title">{{ art.title }}</strong>
              <span class="dp-arrow">→</span>
            </a>
          </li>
        </ul>
      </div>
    </section>

    <!-- 12. 编辑原则（研究部宣言） -->
    <section class="sa-section sa-section-alt">
      <div class="sa-wrap sa-reveal">
        <div class="manifesto-grid">
          <div class="manifesto-left">
            <span class="sa-kicker">SECTION 12 // EDITORIAL MANIFESTO</span>
            <h2 class="sa-title">SIGNAL ARCHIVE 编辑原则</h2>
            <p class="sa-desc">
              tizir.blog 是一家长期运营的中文梯子研究与网络技术编辑部。我们把可核实信息、真实使用体验与技术原理放在第一位。
            </p>
            <div class="mf-links">
              <a href="/faq/editorial-policy" class="sa-btn sa-btn-ghost">完整编辑原则与免责声明</a>
              <a href="/ranking/criteria" class="sa-btn sa-btn-ghost">排行榜评分权重说明</a>
            </div>
          </div>

          <ol class="manifesto-rules">
            <li>
              <span>01</span>
              <div>
                <strong>不唯低价与流量数字论</strong>
                <p>排序优先考量晚高峰稳定性、三网线路扎实度、速度表现与客服工单处理速度。</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <strong>明示折前原价与优惠码</strong>
                <p>所有套餐严格标注核实后的折前原价，未核实字段一律标“待核实”，绝不捏造数据。</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <strong>如实标注停更软件</strong>
                <p>对已停止维护的客户端（如 Clash for Windows、ClashX、SSR）明确警示风险并给出替代路径。</p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <!-- 13. 暗色工业页脚 -->
    <footer class="sa-footer">
      <div class="sa-wrap footer-layout">
        <div class="ft-colophon">
          <div class="ft-logo">SIGNAL ARCHIVE // TIZIR.BLOG</div>
          <p>2026—2027 梯子研究与推荐编辑部 · 专注线路架构、品牌档案、协议科普与全平台客户端实战。</p>
          <p class="ft-meta">© 2026 TIZIR.BLOG · ALL ARCHIVE ENTRIES VERIFIED 2026-12-20</p>
        </div>

        <div class="ft-col">
          <h4>RANKINGS</h4>
          <ul>
            <li><a href="/ranking/">2026—2027 推荐总榜</a></li>
            <li><a href="/ranking/2026">2026 梯子推荐</a></li>
            <li><a href="/ranking/2027">2027 梯子推荐</a></li>
            <li><a href="/ranking/stable">稳定梯子推荐</a></li>
            <li><a href="/ranking/value">性价比梯子推荐</a></li>
          </ul>
        </div>

        <div class="ft-col">
          <h4>RESEARCH</h4>
          <ul>
            <li><a href="/brands/">品牌研究档案库</a></li>
            <li><a href="/routes/transit">中转线路研究</a></li>
            <li><a href="/routes/iepl-vs-iplc">IEPL 与 IPLC 专线</a></li>
            <li><a href="/routes/ip-types">原生与住宅 IP 辨别</a></li>
            <li><a href="/protocols/">代理协议档案</a></li>
          </ul>
        </div>

        <div class="ft-col">
          <h4>CLIENTS</h4>
          <ul>
            <li><a href="/clients/windows/">Windows 客户端</a></li>
            <li><a href="/clients/macos/">macOS 客户端</a></li>
            <li><a href="/clients/android/">Android 客户端</a></li>
            <li><a href="/clients/ios/">iOS 客户端</a></li>
            <li><a href="/clients/linux/">Linux 客户端</a></li>
          </ul>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
/* 03. 深度测评不对称双栏 */
.review-split {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr);
  border: 1px solid var(--border-strong);
  background-color: var(--bg-secondary);
}

.review-lead {
  padding: 28px;
  border-right: 1px solid var(--border-strong);
  text-decoration: none;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background-color: var(--bg-panel);
  transition: background-color 0.18s ease;
}

.review-lead:hover {
  background-color: var(--bg-elevated);
}

.review-lead h3 {
  margin: 18px 0 12px;
  font-size: 1.45rem;
  font-weight: 900;
  line-height: 1.3;
  color: var(--text-main);
}

.review-lead p {
  margin: 0 0 24px;
  font-size: 14px;
  line-height: 1.72;
  color: var(--text-secondary);
}

.lead-arrow {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  color: var(--accent-primary);
}

.review-ledger {
  list-style: none;
  margin: 0;
  padding: 0;
}

.review-ledger li {
  border-bottom: 1px solid var(--border);
}

.review-ledger li:last-child {
  border-bottom: none;
}

.ledger-link {
  display: grid;
  grid-template-columns: 74px minmax(0, 1fr) 24px;
  align-items: center;
  gap: 12px;
  padding: 18px 20px;
  text-decoration: none;
  transition: background-color 0.16s ease;
}

.ledger-link:hover {
  background-color: var(--bg-elevated);
}

.ledger-code {
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 700;
  color: var(--accent-primary);
}

.ledger-copy strong {
  display: block;
  font-size: 14.5px;
  color: var(--text-main);
  margin-bottom: 4px;
}

.ledger-copy span {
  display: block;
  font-size: 12.5px;
  color: var(--text-secondary);
  line-height: 1.5;
}

.ledger-go {
  font-family: var(--font-mono);
  color: var(--text-muted);
}

.ledger-link:hover .ledger-go {
  color: var(--accent-primary);
}

/* 04. 线路快速对比条 */
.route-quick-bar {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-left: 1px solid var(--border-strong);
  border-right: 1px solid var(--border-strong);
  border-bottom: 1px solid var(--border-strong);
  background-color: var(--bg-main);
}

.route-quick-bar a {
  padding: 13px 16px;
  border-right: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--text-secondary);
  text-decoration: none;
}

.route-quick-bar a:last-child {
  border-right: none;
}

.route-quick-bar a:hover {
  color: var(--accent-primary);
  background-color: var(--bg-panel);
}

/* 05 & 06 & 08. 通用暗色数据表格 */
.os-tabs {
  display: flex;
  flex-wrap: wrap;
  border: 1px solid var(--border-strong);
  border-bottom: none;
  background-color: var(--bg-main);
}

.os-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 16px;
  background: transparent;
  border: none;
  border-right: 1px solid var(--border);
  color: var(--text-secondary);
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
}

.os-tab.active {
  background-color: var(--accent-primary);
  color: #101210;
}

.os-code {
  font-family: var(--font-mono);
  font-size: 11px;
  opacity: 0.75;
}

.os-banner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 11px 16px;
  background-color: var(--bg-panel);
  border: 1px solid var(--border-strong);
  border-bottom: none;
  font-size: 13px;
  color: var(--text-secondary);
}

.os-banner a {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent-primary);
  text-decoration: none;
}

.client-table-wrap {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border: 1px solid var(--border-strong);
  background-color: var(--bg-secondary);
}

.sa-data-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 720px;
}

.sa-data-table th {
  text-align: left;
  padding: 12px 14px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--text-muted);
  background-color: var(--bg-main);
  border-bottom: 1px solid var(--border-strong);
  white-space: nowrap;
}

.sa-data-table td {
  padding: 13px 14px;
  font-size: 13.5px;
  color: var(--text-main);
  border-bottom: 1px solid var(--border);
}

.sa-data-table tbody tr:hover {
  background-color: var(--bg-elevated);
}

.muted-cell {
  color: var(--text-muted) !important;
}

.lime-cell {
  color: var(--accent-primary) !important;
  font-weight: 700;
}

.tbl-link,
.tbl-brand {
  color: var(--accent-primary);
  text-decoration: none;
  font-weight: 700;
}

.tbl-brand {
  color: var(--text-main);
}

.tbl-brand:hover,
.tbl-link:hover {
  color: var(--accent-primary);
  text-decoration: underline;
}

/* 07. IP 三栏技术注释 */
.ip-columns {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.ip-col-item {
  border-left: 2px solid var(--accent-primary);
  padding: 4px 0 4px 18px;
  text-decoration: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ip-code {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--accent-primary);
}

.ip-col-item h3 {
  margin: 0;
  font-size: 1.08rem;
  font-weight: 800;
  color: var(--text-main);
}

.ip-col-item p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
  flex: 1;
}

.ip-go {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--text-muted);
}

.ip-col-item:hover .ip-go {
  color: var(--accent-primary);
}

/* 09. 横向步骤时间轴 */
.timeline-row {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  border-top: 1px solid var(--border-strong);
}

.timeline-row li {
  border-right: 1px solid var(--border);
  padding: 20px 16px 8px 0;
}

.timeline-row li:not(:first-child) {
  padding-left: 16px;
}

.timeline-row li:last-child {
  border-right: none;
}

.tl-link {
  text-decoration: none;
  display: block;
}

.tl-num {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 1.65rem;
  font-weight: 800;
  color: var(--accent-primary);
  margin-bottom: 10px;
}

.tl-link h3 {
  margin: 0 0 8px;
  font-size: 15px;
  font-weight: 800;
  color: var(--text-main);
}

.tl-link p {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-secondary);
}

/* 10. 首页 FAQ 手风琴 */
.sa-faq-box {
  border: 1px solid var(--border-strong);
  background-color: var(--bg-main);
}

.sa-faq-item {
  border-bottom: 1px solid var(--border);
}

.sa-faq-item:last-child {
  border-bottom: none;
}

.sa-faq-q {
  width: 100%;
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) 24px;
  align-items: center;
  gap: 10px;
  padding: 16px 18px;
  background: transparent;
  border: none;
  text-align: left;
  color: var(--text-main);
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}

.sa-faq-q:hover {
  background-color: var(--bg-secondary);
}

.fq-num,
.fq-sign {
  font-family: var(--font-mono);
  color: var(--accent-primary);
}

.fq-sign {
  text-align: right;
  font-size: 18px;
}

.sa-faq-a {
  padding: 0 20px 18px 72px;
}

.sa-faq-a p {
  margin: 0;
  font-size: 14px;
  line-height: 1.75;
  color: var(--text-secondary);
}

/* 11. 最新研究文章索引清单 */
.dispatch-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--border-strong);
}

.dispatch-row {
  display: grid;
  grid-template-columns: 104px 96px minmax(0, 1fr) 24px;
  align-items: center;
  gap: 14px;
  padding: 14px 10px;
  border-bottom: 1px solid var(--border);
  text-decoration: none;
  transition: background-color 0.16s ease;
}

.dispatch-row:hover {
  background-color: var(--bg-secondary);
}

.dp-date {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-muted);
}

.dp-title {
  font-size: 14.5px;
  color: var(--text-main);
}

.dp-arrow {
  font-family: var(--font-mono);
  color: var(--accent-primary);
  text-align: right;
}

/* 12. 编辑原则 */
.manifesto-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
  gap: 36px;
  align-items: start;
}

.mf-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 22px;
}

.manifesto-rules {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--border-strong);
}

.manifesto-rules li {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid var(--border);
}

.manifesto-rules span {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 800;
  color: var(--accent-primary);
}

.manifesto-rules strong {
  display: block;
  font-size: 15px;
  color: var(--text-main);
  margin-bottom: 4px;
}

.manifesto-rules p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

/* 13. 暗色工业页脚 */
.sa-footer {
  background-color: var(--bg-main);
  border-top: 1px solid var(--border-strong);
  padding: 52px 0 60px;
}

.footer-layout {
  display: grid;
  grid-template-columns: 1.7fr 1fr 1fr 1fr;
  gap: 32px;
}

.ft-logo {
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 800;
  color: var(--accent-primary);
  letter-spacing: 0.06em;
  margin-bottom: 12px;
}

.ft-colophon p {
  margin: 0 0 10px;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.ft-meta {
  font-family: var(--font-mono);
  font-size: 11px !important;
  color: var(--text-muted) !important;
}

.ft-col h4 {
  margin: 0 0 12px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-muted);
  letter-spacing: 0.08em;
}

.ft-col ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ft-col a {
  font-size: 13.5px;
  color: var(--text-secondary);
  text-decoration: none;
}

.ft-col a:hover {
  color: var(--accent-primary);
}

@media (max-width: 960px) {
  .review-split,
  .ip-columns,
  .manifesto-grid,
  .footer-layout {
    grid-template-columns: 1fr;
  }
  .review-lead {
    border-right: none;
    border-bottom: 1px solid var(--border-strong);
  }
  .route-quick-bar {
    grid-template-columns: 1fr;
  }
  .route-quick-bar a {
    border-right: none;
    border-bottom: 1px solid var(--border);
  }
  .timeline-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .timeline-row li {
    border-bottom: 1px solid var(--border);
  }
}

@media (max-width: 640px) {
  .timeline-row {
    grid-template-columns: 1fr;
  }
  .timeline-row li {
    border-right: none;
    padding: 16px 0;
  }
  .timeline-row li:not(:first-child) {
    padding-left: 0;
  }
  .dispatch-row {
    grid-template-columns: 1fr;
    gap: 6px;
  }
  .dp-arrow {
    display: none;
  }
  .sa-faq-a {
    padding: 0 16px 16px 16px;
  }
}
</style>
