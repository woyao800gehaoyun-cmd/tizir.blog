<script setup lang="ts">
import { ref, onMounted } from 'vue'
import PearlHero3D from './PearlHero3D.vue'
import RankingBoard from './RankingBoard.vue'
import BrandExplorer from './BrandExplorer.vue'
import { visibleBrands, getClientsByPlatform } from '@data/index'

const openFaqIdx = ref<number | null>(0)
const activeDeviceTab = ref<'Windows' | 'macOS' | 'Android' | 'iOS' | 'Linux'>('Windows')

const routeCards = [
  { title: '中转线路', badge: '日常主力', desc: '通过国内合规入口服务器中转至海外落地节点，兼顾稳定与性价比。', url: '/routes/transit' },
  { title: 'BGP 线路', badge: '多线冗余', desc: '聚合电信、联通、移动等多家运营商出口，智能路由降低跨网抖动。', url: '/routes/bgp' },
  { title: '直连线路', badge: '轻量入门', desc: '本地直连海外服务器，结构简单但易受晚高峰国际出口拥塞影响。', url: '/routes/direct' },
  { title: 'IEPL 专线', badge: '低延迟专线', desc: '以太网点对点专线架构，绕开公网拥塞，适合高频低延迟办公场景。', url: '/routes/iepl' },
  { title: 'IPLC 专线', badge: '传统国际专线', desc: '端到端国际私有租用电路，独立通道稳定性高但带宽成本昂贵。', url: '/routes/iplc' }
]

const protocolCards = [
  { title: 'Shadowsocks (SS)', desc: '轻量流加密代理协议，2022 AEAD 新版在专线场景中效率极高。', url: '/protocols/ss' },
  { title: 'ShadowsocksR (SSR)', desc: '历史分支协议，已长期停止维护，本站仅作兼容背景与迁移说明。', url: '/protocols/ssr' },
  { title: 'V2Ray / VMess / VLESS', desc: '模块化代理平台，VLESS + XTLS Reality 已成为现代主流组合。', url: '/protocols/v2ray' },
  { title: 'Trojan', desc: '依托标准 TLS 伪装为常规 HTTPS 流量，握手简洁且跨端兼容度高。', url: '/protocols/trojan' },
  { title: 'Hysteria2', desc: '基于 QUIC 与暴力拥塞控制协议，擅长在弱网与高丢包环境中维持吞吐。', url: '/protocols/hysteria2' },
  { title: 'TUIC', desc: '基于 QUIC 的低延迟异步多路复用协议，支持 0-RTT 握手优化。', url: '/protocols/tuic' }
]

const ipCards = [
  { title: '原生 IP、家宽 IP、住宅 IP 区别', desc: '厘清地理归属、WHOIS 广播记录与 ASN 类型的真实差异。', url: '/routes/ip-types' },
  { title: '机房 IP 与静态住宅 ISP IP 对比', desc: '解释 IDC 机房段、双 ISP 节点与家庭宽带在实际业务风控中的差别。', url: '/routes/native-vs-residential-ip' },
  { title: '如何查看与判断节点 IP 类型', desc: '提供可自行复核的 ASN、IP 库与路由追踪判断方法，不轻信营销标签。', url: '/knowledge/ip-check' }
]

const latestReviews = [
  { title: '单品牌测评框架：如何科学拆解一家梯子服务', tag: '深度测评', url: '/reviews/single-brand' },
  { title: '品牌横向对比方法：线路、倍率与客户端兼容', tag: '横向对比', url: '/reviews/horizontal' },
  { title: '长期使用稳定性分析：晚高峰与跨运营商指标', tag: '长期追踪', url: '/reviews/long-term' },
  { title: '梯子套餐与隐性成本分析：倍率与限速核查', tag: '套餐分析', url: '/reviews/package-analysis' }
]

const comparisons = [
  { title: '梯子月付与年付区别：现金流与风险权衡', url: '/comparison/monthly-vs-yearly' },
  { title: '中转梯子与专线梯子对比：日常与高频办公怎么选', url: '/comparison/transit-vs-dedicated' },
  { title: 'Clash Verge Rev 与 V2RayN 深度对比', url: '/comparison/clash-vs-v2rayn' },
  { title: 'Shadowrocket、Quantumult X 与 Stash 对比', url: '/comparison/shadowrocket-vs-qx-stash' },
  { title: 'v2rayNG 与 FlClash 安卓客户端对比', url: '/comparison/v2rayng-vs-flclash' },
  { title: 'Mihomo 与 sing-box 内核技术对比', url: '/comparison/mihomo-vs-singbox' }
]

const guidesList = [
  { title: '2026—2027 梯子选购指南：核心维度全解析', url: '/guides/how-to-choose' },
  { title: '梯子怎么购买：月付试错与避坑清单', url: '/guides/how-to-buy' },
  { title: '梯子流量倍率是什么意思？真实流量核算方法', url: '/guides/traffic-multiplier' },
  { title: '梯子支持多少设备？手机与电脑同时使用说明', url: '/guides/device-limit' },
  { title: '如何判断梯子品牌是否可靠？7项核查指标', url: '/guides/reliability-check' }
]

const tutorialsList = [
  { title: '新手梯子使用教程：从获取到首次连接', url: '/guides/beginner-tutorial' },
  { title: '梯子订阅怎么导入：全平台通用操作步骤', url: '/guides/subscription-import' },
  { title: 'Clash Verge Rev Windows/Mac 完整配置指南', url: '/clients/clash-verge-rev' },
  { title: 'Shadowrocket 小火箭 iOS 订阅与分流设置', url: '/clients/shadowrocket' },
  { title: 'Ubuntu 与 Linux 终端/Mihomo 订阅导入教程', url: '/clients/linux/ubuntu-guide' }
]

const latestArticles = [
  { title: '2026梯子推荐：稳定与性价比选择指南', cat: '年度推荐', url: '/ranking/2026' },
  { title: '2027梯子推荐：新协议演进与品牌选择参考', cat: '年度前瞻', url: '/ranking/2027' },
  { title: 'IEPL 和 IPLC 有什么区别？架构与成本解析', cat: '线路专题', url: '/routes/iepl-vs-iplc' },
  { title: 'VLESS 和 VMess 区别：为什么新版更推荐 VLESS', cat: '协议专题', url: '/protocols/vless-vs-vmess' },
  { title: '梯子晚高峰为什么会卡？排查与缓解思路', cat: '故障排查', url: '/knowledge/peak-hour-lag' },
  { title: '梯子和 VPN 有什么区别？原理与分流对比', cat: '网络知识', url: '/knowledge/ladder-vs-vpn' }
]

const homeFaqs = [
  {
    q: '2026—2027 梯子推荐榜为什么把光年梯排第一、极连云排第二？',
    a: '我们没有只盯着单价或流量大小来排座次。站在普通消费者日常使用的角度，买梯子最影响心情的其实是四件事：晚高峰稳不稳、线路绕不绕、打开网页视频快不快，以及遇到订阅或节点问题时客服处理够不够快。光年梯和极连云在这四个核心体验上最省心，同时光年梯主推 89 元限时年付小包（每月 50G）和 89 元 200G 不限时包，极连云首推 96 元/年（每月 60G）限时年付套餐，实用度都很高。'
  },
  {
    q: '六家品牌的优惠码分别是什么？价格是折前还是折后？',
    a: '已核实的对应优惠码为：光年梯 GNT80、极连云 JLY888、快狸 kl888、速界 sujie888、边缘节点 xk808、可信云 kxy80。站内标注的所有套餐价格均为打折前原价，下单结算时输入优惠码可实时看到折后金额。'
  },
  {
    q: '预算在百元以内、平时只是查资料或当备用，选哪款最划算？',
    a: '优先看光年梯的 89 元限时年付小包（每月 50G）或 89 元 200G 不限时流量包（用完为止），以及极连云首推的 96 元/年（每月 60G）限时年付套餐。如果想先月付试水，快狸（15元/50G）、速界（15元/50G）和可信云（15元/60G）也都可以低门槛起步。'
  },
  {
    q: 'Clash for Windows 还能继续下载使用吗？',
    a: '不推荐。Clash for Windows 原作者已于 2023 年 11 月停止维护并归档仓库，继续使用旧版本既存在安全隐患又不支持 VLESS、Hysteria2 等现代协议。桌面端建议迁移至活跃开源的 Clash Verge Rev 或 v2rayN。'
  },
  {
    q: '手机（iOS/Android）和电脑（Windows/macOS/Linux）可以共用一个订阅吗？',
    a: '多数服务商支持多设备同时在线，但不同套餐会对同时在线 IP 数或设备数设定上限。导入同一订阅前，请先确认服务商的设备数规则与客户端兼容格式。'
  }
]

const platformHubs: Array<{
  platform: 'Windows' | 'macOS' | 'Android' | 'iOS' | 'Linux'
  label: string
  url: string
  intro: string
}> = [
  {
    platform: 'Windows',
    label: 'Windows 客户端中心',
    url: '/clients/windows/',
    intro: '推荐 Clash Verge Rev 与 v2rayN，覆盖系统代理、TUN 虚拟网卡与订阅自动更新。'
  },
  {
    platform: 'macOS',
    label: 'Mac 客户端中心',
    url: '/clients/macos/',
    intro: '适配 Apple Silicon 与 Intel Mac，涵盖 Clash Verge Rev Mac、Stash 与 sing-box。'
  },
  {
    platform: 'Android',
    label: 'Android 客户端中心',
    url: '/clients/android/',
    intro: '主力推荐 v2rayNG、FlClash 与 sing-box，支持分应用代理与后台保活配置。'
  },
  {
    platform: 'iOS',
    label: 'iOS 客户端中心',
    url: '/clients/ios/',
    intro: '详解 Shadowrocket 小火箭、Quantumult X 与 Stash 订阅导入及分流配置。'
  },
  {
    platform: 'Linux',
    label: 'Linux 客户端中心',
    url: '/clients/linux/',
    intro: '覆盖 Ubuntu 桌面、Mihomo 命令行、sing-box 与 systemd 守护进程部署。'
  }
]

onMounted(() => {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const els = document.querySelectorAll('.pearl-reveal')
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
    { threshold: 0.08 }
  )
  els.forEach((el) => io.observe(el))
})
</script>

<template>
  <div class="tizir-home">
    <!-- 02. Hero 首屏 -->
    <PearlHero3D />

    <!-- 03. 2026—2027 梯子推荐排行榜 -->
    <section id="ranking-board" class="pearl-section">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">01 · 核心榜单</span>
            <h2 class="pearl-section-title">2026—2027 梯子推荐排行榜</h2>
            <p class="pearl-section-desc">
              榜单排序与品牌档案完全解耦，支持按 2026、2027、稳定、高速、便宜、性价比六个维度实时切换与排序。
            </p>
          </div>
          <a href="/ranking/" class="pearl-btn pearl-btn-soft">查看完整排行榜与评选标准 →</a>
        </div>
        <RankingBoard />
      </div>
    </section>

    <!-- 04, 05, 06. 初始六家品牌展示 + 快速搜索 + 多维筛选 -->
    <section id="brand-database" class="pearl-section pearl-section-alt">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">02 · 动态品牌数据库</span>
            <h2 class="pearl-section-title">初始六家品牌档案、快速搜索与多维筛选</h2>
            <p class="pearl-section-desc">
              每个品牌均以独立 JSON 数据文件维护，支持按状态、线路、协议、客户端、预算与流量实时筛选，随时扩展至任意数量。
            </p>
          </div>
          <a href="/brands/filter" class="pearl-btn pearl-btn-soft">打开高级筛选器 →</a>
        </div>
        <BrandExplorer :compact="false" />
      </div>
    </section>

    <!-- 07, 08, 09. 按线路 / 按协议 / 按设备快速选择 -->
    <section class="pearl-section">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">03 · 场景化决策导航</span>
            <h2 class="pearl-section-title">按线路、协议与设备快速选择</h2>
            <p class="pearl-section-desc">
              先明确你的宽带环境、目标协议与常用终端设备，再匹配对应技术专题与兼容客户端。
            </p>
          </div>
        </div>

        <div class="selector-block pearl-reveal">
          <h3 class="sub-block-title">按线路选择</h3>
          <div class="five-grid">
            <a v-for="r in routeCards" :key="r.url" :href="r.url" class="mini-card pearl-card">
              <span class="pearl-pill">{{ r.badge }}</span>
              <h4>{{ r.title }}</h4>
              <p>{{ r.desc }}</p>
            </a>
          </div>
        </div>

        <div class="selector-block pearl-reveal">
          <h3 class="sub-block-title">按协议选择</h3>
          <div class="three-grid">
            <a v-for="p in protocolCards" :key="p.url" :href="p.url" class="mini-card pearl-card">
              <h4>{{ p.title }}</h4>
              <p>{{ p.desc }}</p>
            </a>
          </div>
        </div>

        <div class="selector-block pearl-reveal">
          <div class="device-head">
            <h3 class="sub-block-title">按设备选择客户端</h3>
            <div class="device-tabs" role="tablist" aria-label="按设备筛选客户端">
              <button
                v-for="hub in platformHubs"
                :key="hub.platform"
                type="button"
                role="tab"
                class="dev-tab"
                :class="{ active: activeDeviceTab === hub.platform }"
                @click="activeDeviceTab = hub.platform"
              >
                {{ hub.platform }}
              </button>
            </div>
          </div>
          <div class="three-grid">
            <a
              v-for="client in getClientsByPlatform(activeDeviceTab)"
              :key="client.id"
              :href="client.docUrl"
              class="mini-card pearl-card"
            >
              <div class="client-top">
                <h4>{{ client.name }}</h4>
                <span
                  class="pearl-pill"
                  :class="
                    client.maintenanceStatus === 'archived'
                      ? 'pearl-pill-archived'
                      : 'pearl-pill-active'
                  "
                >
                  {{ client.maintenanceStatus === 'archived' ? '已停更' : client.pricing }}
                </span>
              </div>
              <p>{{ client.summary }}</p>
              <span class="client-core">内核：{{ client.core }}</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 10. 梯子品牌数据库总览表 -->
    <section class="pearl-section pearl-section-alt">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">04 · 结构化索引</span>
            <h2 class="pearl-section-title">梯子品牌数据库一览</h2>
            <p class="pearl-section-desc">
              公开展示每家品牌档案的核实状态、线路、协议、设备限制与核实日期，任何变更均可追溯。
            </p>
          </div>
          <a href="/brands/packages" class="pearl-btn pearl-btn-soft">查看套餐对比表 →</a>
        </div>

        <div class="db-table-wrap pearl-card">
          <table class="db-table">
            <thead>
              <tr>
                <th>顺位</th>
                <th>品牌档案</th>
                <th>核实状态</th>
                <th>优惠码</th>
                <th>线路类型</th>
                <th>最近核实</th>
                <th>详情 / 官网</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="b in visibleBrands" :key="b.id">
                <td>#{{ b.ranking ?? '—' }}</td>
                <td><strong>{{ b.name }}</strong></td>
                <td>
                  <span class="pearl-pill" :class="b.status === 'active' ? 'pearl-pill-active' : 'pearl-pill-pending'">
                    {{ b.status === 'active' ? '已核实' : '待补充' }}
                  </span>
                </td>
                <td><code>{{ b.promotionCode || '—' }}</code></td>
                <td>{{ b.routeTypes.length ? b.routeTypes.join(' / ') : '待核实' }}</td>
                <td>{{ b.lastVerified || '待导入' }}</td>
                <td>
                  <a :href="`/brands/${b.slug}`" class="table-link">档案</a>
                  <template v-if="b.registerUrl">
                    · <a :href="b.registerUrl" target="_blank" rel="noopener noreferrer nofollow" class="table-link">官网直达 ↗</a>
                  </template>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- 11 & 12. 最新深度测评 + 品牌横向对比 -->
    <section class="pearl-section">
      <div class="pearl-container two-col-layout">
        <div class="pearl-reveal">
          <span class="pearl-eyebrow">05 · 深度测评</span>
          <h2 class="pearl-section-title">最新深度测评方法与报告</h2>
          <p class="pearl-section-desc">拒绝模板化软文，围绕线路拓扑、套餐隐性成本与长期稳定性展开拆解。</p>
          <div class="stack-links">
            <a v-for="item in latestReviews" :key="item.url" :href="item.url" class="stack-card pearl-card">
              <span class="pearl-pill">{{ item.tag }}</span>
              <strong>{{ item.title }}</strong>
            </a>
          </div>
        </div>

        <div class="pearl-reveal">
          <span class="pearl-eyebrow">06 · 横向对比</span>
          <h2 class="pearl-section-title">品牌、方案与客户端横向对比</h2>
          <p class="pearl-section-desc">针对用户最容易犹豫的二选一/三选一决策场景，给出清晰对照表。</p>
          <div class="stack-links">
            <a v-for="item in comparisons" :key="item.url" :href="item.url" class="stack-card pearl-card">
              <span class="pearl-pill">专题对比</span>
              <strong>{{ item.title }}</strong>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 13, 14, 15, 16, 17. 五大平台客户端中心 -->
    <section class="pearl-section pearl-section-alt">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">07 · 全平台客户端中心</span>
            <h2 class="pearl-section-title">Windows · macOS · Android · iOS · Linux 客户端指南</h2>
            <p class="pearl-section-desc">
              五大操作系统独立专区，覆盖安装、订阅导入、分流规则、TUN 模式与常见故障处理。
            </p>
          </div>
          <a href="/clients/" class="pearl-btn pearl-btn-soft">进入全部客户端 →</a>
        </div>

        <div class="five-grid pearl-reveal">
          <a v-for="hub in platformHubs" :key="hub.platform" :href="hub.url" class="hub-card pearl-card">
            <span class="hub-os">{{ hub.platform }}</span>
            <h3>{{ hub.label }}</h3>
            <p>{{ hub.intro }}</p>
            <span class="hub-more">查看 {{ hub.platform }} 教程 →</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 18, 19, 20. 线路技术专题 + 协议知识专题 + IP类型专题 -->
    <section class="pearl-section">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">08 · 网络技术专题</span>
            <h2 class="pearl-section-title">线路技术、协议知识与 IP 类型专题</h2>
            <p class="pearl-section-desc">
              读懂底层网络与传输原理，不再被“伪专线”“假原生IP”等营销话术误导。
            </p>
          </div>
        </div>

        <div class="three-grid pearl-reveal">
          <div class="topic-pillar pearl-card">
            <span class="pearl-pill">线路技术专题</span>
            <h3>中转、BGP、直连与 IEPL/IPLC</h3>
            <ul>
              <li><a href="/routes/transit-vs-direct">中转梯子与直连梯子区别</a></li>
              <li><a href="/routes/bgp-vs-iepl">BGP 和 IEPL 线路有什么区别</a></li>
              <li><a href="/routes/iepl-vs-iplc">IEPL 和 IPLC 专线区别详解</a></li>
              <li><a href="/routes/bgp">BGP 梯子线路指南</a></li>
            </ul>
          </div>

          <div class="topic-pillar pearl-card">
            <span class="pearl-pill">协议知识专题</span>
            <h3>主流代理协议演进与选型</h3>
            <ul>
              <li><a href="/protocols/ss-vs-ssr">SS 和 SSR 区别与停更现状</a></li>
              <li><a href="/protocols/v2ray-vs-trojan">V2Ray 和 Trojan 区别对比</a></li>
              <li><a href="/protocols/vless-vs-vmess">VLESS 和 VMess 区别解析</a></li>
              <li><a href="/protocols/hysteria2">Hysteria2 协议原理与适用场景</a></li>
            </ul>
          </div>

          <div class="topic-pillar pearl-card">
            <span class="pearl-pill">IP 类型专题</span>
            <h3>原生 IP、家宽 IP 与住宅 IP</h3>
            <ul>
              <li v-for="ip in ipCards" :key="ip.url">
                <a :href="ip.url">{{ ip.title }}</a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- 21 & 22. 梯子选购指南 + 新手使用教程 -->
    <section class="pearl-section pearl-section-alt">
      <div class="pearl-container two-col-layout">
        <div class="pearl-reveal">
          <span class="pearl-eyebrow">09 · 选购决策</span>
          <h2 class="pearl-section-title">梯子选购指南</h2>
          <p class="pearl-section-desc">面向首次选购或打算更换服务商的用户，提供可执行的避坑清单。</p>
          <div class="stack-links">
            <a v-for="g in guidesList" :key="g.url" :href="g.url" class="stack-card pearl-card">
              <strong>{{ g.title }}</strong>
            </a>
          </div>
        </div>

        <div class="pearl-reveal">
          <span class="pearl-eyebrow">10 · 实操上手</span>
          <h2 class="pearl-section-title">新手使用教程</h2>
          <p class="pearl-section-desc">按步骤演示订阅链接获取、导入客户端、节点测速与分流模式切换。</p>
          <div class="stack-links">
            <a v-for="t in tutorialsList" :key="t.url" :href="t.url" class="stack-card pearl-card">
              <strong>{{ t.title }}</strong>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 23. 高频问题 FAQ -->
    <section class="pearl-section">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">11 · 高频问题</span>
            <h2 class="pearl-section-title">选购与使用高频问题解答</h2>
            <p class="pearl-section-desc">先看最常被搜索的 5 个核心疑问，更多长尾故障排查请进入 FAQ 中心。</p>
          </div>
          <a href="/faq/" class="pearl-btn pearl-btn-soft">查看全部 FAQ →</a>
        </div>

        <div class="home-faq-list">
          <div v-for="(item, idx) in homeFaqs" :key="idx" class="home-faq-item pearl-card">
            <button
              type="button"
              class="home-faq-q"
              :aria-expanded="openFaqIdx === idx"
              @click="openFaqIdx = openFaqIdx === idx ? null : idx"
            >
              <span>{{ item.q }}</span>
              <span class="faq-plus">{{ openFaqIdx === idx ? '−' : '+' }}</span>
            </button>
            <div v-show="openFaqIdx === idx" class="home-faq-a">
              <p>{{ item.a }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 24. 最新文章 -->
    <section class="pearl-section pearl-section-alt">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">12 · 编辑部更新</span>
            <h2 class="pearl-section-title">最新深度文章与知识库</h2>
          </div>
          <a href="/knowledge/" class="pearl-btn pearl-btn-soft">浏览网络知识库 →</a>
        </div>

        <div class="three-grid pearl-reveal">
          <a v-for="art in latestArticles" :key="art.url" :href="art.url" class="mini-card pearl-card">
            <span class="pearl-pill">{{ art.cat }}</span>
            <h4>{{ art.title }}</h4>
            <span class="read-more">阅读全文 →</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 25 & 26. 编辑原则 + 关于本站 -->
    <section class="pearl-section">
      <div class="pearl-container two-col-layout">
        <article class="editorial-card pearl-card">
          <span class="pearl-eyebrow">13 · 编辑原则</span>
          <h2>我们如何撰写每一篇内容与品牌档案</h2>
          <ul class="principle-list">
            <li><strong>先给结论（Answer-First）：</strong>每篇核心文章开篇直接回答用户最关心的问题，不铺垫空洞套话。</li>
            <li><strong>不伪造实测与商业信息：</strong>缺乏真实核实来源的价格、节点、优惠码与测速一律标注“待核实”，拒绝编造。</li>
            <li><strong>如实标注软件维护状态：</strong>对已停止维护或归档的客户端（如 Clash for Windows）明确提示风险并给出替代方案。</li>
            <li><strong>持续迭代与结构化维护：</strong>品牌、套餐、榜单与关键词独立维护，确保信息随时间推移可持续更新。</li>
          </ul>
        </article>

        <article class="editorial-card pearl-card">
          <span class="pearl-eyebrow">14 · 关于本站</span>
          <h2>关于 tizir.blog（Pearl Editorial）</h2>
          <p>
            tizir.blog 是一个长期运营的中文梯子推荐与网络技术知识门户，专注于 2026—2027 年梯子服务选型、线路与传输协议科普、全平台客户端配置及连接故障排查。
          </p>
          <p>
            本站致力于用清晰、客观、结构化的编辑部标准帮助中文读者理解不同线路架构、流量倍率与客户端生态的真实差异，降低试错成本。
          </p>
          <div class="about-links">
            <a href="/faq/editorial-policy" class="pearl-btn pearl-btn-soft">完整编辑原则与免责声明</a>
            <a href="/ranking/criteria" class="pearl-btn pearl-btn-soft">查看排行榜评选标准</a>
          </div>
        </article>
      </div>
    </section>

    <!-- 27. 页脚 -->
    <footer class="pearl-footer">
      <div class="pearl-container footer-grid">
        <div class="footer-brand">
          <strong>tizir.blog</strong>
          <p>2026—2027 梯子推荐排行榜与网络技术指南 · Pearl Editorial 珍珠雾银数字编辑部。</p>
          <p class="footer-copy">© 2026 tizir.blog · 仅提供网络技术信息整理与客户端使用参考。</p>
        </div>

        <div class="footer-col">
          <h4>核心榜单</h4>
          <ul>
            <li><a href="/ranking/">2026—2027综合榜</a></li>
            <li><a href="/ranking/2026">2026梯子推荐</a></li>
            <li><a href="/ranking/2027">2027梯子推荐</a></li>
            <li><a href="/ranking/stable">稳定梯子推荐</a></li>
            <li><a href="/ranking/value">性价比梯子推荐</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>线路与协议</h4>
          <ul>
            <li><a href="/routes/transit">中转线路指南</a></li>
            <li><a href="/routes/bgp">BGP线路指南</a></li>
            <li><a href="/routes/iepl-vs-iplc">IEPL与IPLC区别</a></li>
            <li><a href="/routes/ip-types">原生/家宽/住宅IP</a></li>
            <li><a href="/protocols/hysteria2">Hysteria2协议</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>客户端中心</h4>
          <ul>
            <li><a href="/clients/windows/">Windows客户端</a></li>
            <li><a href="/clients/macos/">macOS客户端</a></li>
            <li><a href="/clients/android/">Android客户端</a></li>
            <li><a href="/clients/ios/">iOS客户端</a></li>
            <li><a href="/clients/linux/">Linux客户端</a></li>
          </ul>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.selector-block {
  margin-bottom: 34px;
}

.selector-block:last-child {
  margin-bottom: 0;
}

.sub-block-title {
  margin: 0 0 14px;
  font-size: 1.12rem;
  font-weight: 800;
  color: var(--text-main);
}

.five-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(210px, 100%), 1fr));
  gap: 16px;
}

.three-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
  gap: 18px;
}

.mini-card {
  padding: 20px;
  text-decoration: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mini-card h4 {
  margin: 0;
  font-size: 1.02rem;
  font-weight: 700;
  color: var(--text-main);
}

.mini-card p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.62;
  color: var(--text-secondary);
  flex: 1;
}

.client-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.client-core {
  font-size: 12px;
  color: #5a84e8;
  font-weight: 600;
}

.device-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.device-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.dev-tab {
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid var(--border-soft);
  background: #ffffff;
  color: var(--text-main);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.dev-tab.active {
  background: linear-gradient(135deg, var(--accent-blue), var(--accent-purple));
  color: #ffffff;
  border-color: transparent;
}

.db-table-wrap {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.db-table-wrap:hover {
  transform: none;
}

.db-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 720px;
}

.db-table th,
.db-table td {
  padding: 13px 14px;
  text-align: left;
  border-bottom: 1px solid var(--border-soft);
  font-size: 13.5px;
}

.db-table th {
  background: #f5f7fc;
  color: var(--text-main);
  font-weight: 700;
}

.table-link {
  color: #5a84e8;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}

.two-col-layout {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 28px;
}

.stack-links {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 18px;
}

.stack-card {
  padding: 16px 18px;
  text-decoration: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.stack-card strong {
  font-size: 14.5px;
  color: var(--text-main);
  line-height: 1.45;
}

.hub-card {
  padding: 20px;
  text-decoration: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hub-os {
  font-size: 12px;
  font-weight: 800;
  color: #5b45a8;
  letter-spacing: 0.04em;
}

.hub-card h3 {
  margin: 0;
  font-size: 1.05rem;
  color: var(--text-main);
}

.hub-card p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.62;
  color: var(--text-secondary);
  flex: 1;
}

.hub-more,
.read-more {
  font-size: 13px;
  font-weight: 700;
  color: #5a84e8;
}

.topic-pillar {
  padding: 22px;
}

.topic-pillar h3 {
  margin: 12px 0 12px;
  font-size: 1.08rem;
  color: var(--text-main);
}

.topic-pillar ul {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.topic-pillar a {
  color: #3a405a;
  font-size: 14px;
  text-decoration: none;
}

.topic-pillar a:hover {
  color: #5a84e8;
  text-decoration: underline;
}

.home-faq-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.home-faq-item {
  overflow: hidden;
}

.home-faq-item:hover {
  transform: none;
}

.home-faq-q {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: transparent;
  border: none;
  text-align: left;
  font-size: 15px;
  font-weight: 700;
  color: var(--text-main);
  cursor: pointer;
}

.faq-plus {
  font-size: 20px;
  color: var(--accent-purple);
  flex-shrink: 0;
}

.home-faq-a {
  padding: 0 20px 18px;
  border-top: 1px solid var(--border-soft);
}

.home-faq-a p {
  margin: 12px 0 0;
  font-size: 14px;
  line-height: 1.75;
  color: var(--text-secondary);
}

.editorial-card {
  padding: 26px;
}

.editorial-card h2 {
  margin: 4px 0 14px;
  font-size: 1.35rem;
  color: var(--text-main);
}

.editorial-card p {
  margin: 0 0 12px;
  font-size: 14.5px;
  line-height: 1.75;
  color: var(--text-secondary);
}

.principle-list {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 14px;
  line-height: 1.7;
  color: #3a405a;
}

.about-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
}

.pearl-footer {
  background: #ffffff;
  border-top: 1px solid var(--border-soft);
  padding: 48px 0 56px;
}

.footer-grid {
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr 1fr;
  gap: 28px;
}

.footer-brand strong {
  font-size: 1.25rem;
  color: var(--text-main);
}

.footer-brand p {
  margin: 10px 0 0;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.footer-copy {
  font-size: 12px !important;
  color: #8c92a8 !important;
}

.footer-col h4 {
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 800;
  color: var(--text-main);
}

.footer-col ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.footer-col a {
  font-size: 13.5px;
  color: var(--text-secondary);
  text-decoration: none;
}

.footer-col a:hover {
  color: #5a84e8;
}

@media (max-width: 900px) {
  .two-col-layout,
  .footer-grid {
    grid-template-columns: 1fr;
  }
}
</style>
