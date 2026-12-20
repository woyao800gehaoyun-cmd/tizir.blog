<script setup lang="ts">
import { ref, computed } from 'vue'
import EditorialHero from './EditorialHero.vue'
import RankingBoard from './RankingBoard.vue'
import BrandExplorer from './BrandExplorer.vue'
import RouteDiagram from './RouteDiagram.vue'
import { visibleBrands, allPackages, getClientsByPlatform } from '@data/index'

const activeOs = ref<'Windows' | 'macOS' | 'Android' | 'iOS' | 'Linux'>('Windows')
const openFaq = ref<number | null>(0)

const osList: Array<{ os: 'Windows' | 'macOS' | 'Android' | 'iOS' | 'Linux'; url: string; note: string }> = [
  { os: 'Windows', url: '/clients/windows/', note: '主力推荐 Clash Verge Rev 与 v2rayN，含 TUN 模式与 WSL2 代理排障。' },
  { os: 'macOS', url: '/clients/macos/', note: '适配 Apple Silicon 与 Intel Mac，涵盖 Clash Verge Rev Mac、Stash 与 sing-box。' },
  { os: 'Android', url: '/clients/android/', note: '推荐 v2rayNG 与 FlClash，覆盖国产手机杀后台保活与分应用代理。' },
  { os: 'iOS', url: '/clients/ios/', note: '详解 Shadowrocket 小火箭、Quantumult X 与 Stash 订阅导入及分流规则。' },
  { os: 'Linux', url: '/clients/linux/', note: '覆盖 Ubuntu 桌面、Mihomo 命令行、sing-box 与 systemd 守护配置。' }
]

const reviewItems = [
  { tag: '总览报告', title: '2026—2027 梯子深度测评总览：六大核实品牌实测复盘', desc: '讲透为什么把光年梯排第一、极连云排第二：不只看价格和流量，更看重晚高峰稳定、三网线路、速度与客服处理效率。', url: '/reviews/' },
  { tag: '单品牌拆解', title: '单品牌逐家深度拆解：六步验货法与真实底细', desc: '从高峰抗压、节点可用率到工单响应，逐一拆解六家核心优势与短板。', url: '/reviews/single-brand' },
  { tag: '横向横评', title: '六大梯子同台横向对比：三网适配与主备搭配', desc: '提供四套“主力 + 备用”组合方案，降低单点故障风险。', url: '/reviews/horizontal' },
  { tag: '长周期复盘', title: '长期使用稳定性深度复盘：用满半年到一年谁扛得住', desc: '识别链路衰减信号、止损红线与跨年续费策略。', url: '/reviews/long-term' },
  { tag: '账单核算', title: '六家梯子套餐结构与真实账单拆解', desc: '核对 28 档折前原价、优惠码折扣与流量倍率隐性成本。', url: '/reviews/package-analysis' }
]

const protocolList = [
  { name: 'Shadowsocks / SS2022', layer: 'TCP / UDP', state: '现役主力', note: '专线与中转场景下效率最高、手机最省电', url: '/protocols/ss' },
  { name: 'VLESS + XTLS Reality', layer: 'TCP / TLS 1.3', state: '现役推荐', note: '砍掉冗余加密、借用大站指纹，抗识别强', url: '/protocols/vless-vs-vmess' },
  { name: 'Trojan', layer: 'TCP / TLS', state: '现役成熟', note: '443 端口 HTTPS 伪装，跨平台兼容最广', url: '/protocols/trojan' },
  { name: 'Hysteria2', layer: 'UDP / QUIC', state: '弱网加速', note: '高丢包直连下吞吐强，需留意省网 UDP QOS', url: '/protocols/hysteria2' },
  { name: 'TUIC v5', layer: 'UDP / QUIC', state: '低延迟复用', note: '0-RTT 握手与原生 UDP 转发', url: '/protocols/tuic' },
  { name: 'ShadowsocksR (SSR)', layer: 'TCP', state: '已停更', note: '2017 年起停止维护，仅作历史迁移说明', url: '/protocols/ssr' }
]

const ipNotes = [
  { title: '原生 IP、家宽 IP、住宅 IP 区别全面解析', desc: '厘清地理归属、WHOIS 广播段与 ASN 类型的真实差别，拆穿伪原生宣传。', url: '/routes/ip-types' },
  { title: '机房 IP、原生 IP 与静态住宅 ISP IP 对比', desc: '说明 IDC 机房段、双 ISP 节点与家庭宽带在实际业务风控中的差异。', url: '/routes/native-vs-residential-ip' },
  { title: '如何自行查验节点 IP 类型与欺诈分', desc: '给出可独立复核的 ASN、RIR 与路由追踪检测方法。', url: '/knowledge/ip-check' }
]

const onboardingSteps = [
  { num: '01', title: '估算月度真实用量', desc: '区分 50G 轻度查资料、100–250G 日常影音与 500G+ 重度需求。', url: '/guides/how-to-choose' },
  { num: '02', title: '月付试水或百元年付', desc: '轻度直选光年梯 89元/年（月50G）或极连云 96元/年（月60G）。', url: '/guides/how-to-buy' },
  { num: '03', title: '核对优惠码与倍率', desc: '下单前填优惠码并确认节点倍率与设备在线规则。', url: '/guides/traffic-multiplier' },
  { num: '04', title: '安装正版活跃客户端', desc: '避开已停更的 Clash for Windows，选用 Verge Rev / 小火箭 / v2rayNG。', url: '/guides/beginner-tutorial' },
  { num: '05', title: '导入订阅开启分流', desc: '复制订阅地址导入客户端，切换规则分流并实测晚高峰节点。', url: '/guides/subscription-import' }
]

const homeFaqs = [
  {
    q: '为什么把光年梯排第一、极连云排第二？',
    a: '排序没有只盯着单价或流量数字。站在普通消费者日常使用的角度，晚高峰稳不稳、三网线路绕不绕、打开网页视频快不快、出问题时客服处理够不够快，才是决定长期省心度的核心。光年梯与极连云在这四项体验上整体领先，加上光年梯主推 89 元/年（每月 50G）与 89 元 200G 不限时、极连云首推 96 元/年（每月 60G），综合推荐度最高。'
  },
  {
    q: '六家品牌的优惠码分别是什么？价格是折前还是折后？',
    a: '站内标注的全部套餐价格均为打折前原价。核实优惠码分别为：光年梯 GNT80、极连云 JLY888、快狸 kl888、速界 sujie888、边缘节点 xk808、可信云 kxy80，结算页填入即可查看实时折后金额。'
  },
  {
    q: 'Clash for Windows 和 ClashX 还能继续用吗？',
    a: '不推荐。两者均已停止维护并归档，继续使用存在安全隐患且无法完整支持新协议。桌面端请直接选用 Clash Verge Rev、v2rayN 或 sing-box。'
  },
  {
    q: '预算百元以内、平时查资料或做备用线选哪个？',
    a: '优先看光年梯 89 元/年（每月 50G）限时年付小包、光年梯 89 元 200G 不限时（用完为止），以及极连云首推的 96 元/年（每月 60G）限时年付套餐。'
  }
]

const pkgMatrix = computed(() => {
  return visibleBrands.map((brand) => {
    const pkgs = allPackages.filter((p) => p.brandId === brand.id && p.status !== 'archived')
    const monthly = pkgs
      .filter((p) => p.billingCycle === 'monthly' && p.priceCny !== null)
      .sort((a, b) => (a.priceCny ?? 9999) - (b.priceCny ?? 9999))
    const annual = pkgs.find((p) => p.billingCycle === 'annual')
    const onetime = pkgs.find((p) => p.billingCycle === 'onetime')
    const top = pkgs
      .filter((p) => p.billingCycle === 'monthly' && p.trafficGb !== null)
      .sort((a, b) => (b.trafficGb ?? 0) - (a.trafficGb ?? 0))[0]

    return {
      brand,
      entry: monthly[0] ? `¥${monthly[0].priceCny} / ${monthly[0].trafficGb}G` : '—',
      annual: annual ? `¥${annual.priceCny}/年（月${annual.trafficGb}G）` : '—',
      onetime: onetime ? `¥${onetime.priceCny} / ${onetime.trafficGb}G` : '—',
      top: top
        ? `¥${top.priceCny} / ${top.trafficGb! >= 1024 ? (top.trafficGb! / 1024).toFixed(top.trafficGb! % 1024 === 0 ? 0 : 1) + 'T' : top.trafficGb + 'G'}`
        : '见官网'
    }
  })
})
</script>

<template>
  <div class="mp-home">
    <!-- 01. 报刊三栏头版首屏 -->
    <EditorialHero />

    <!-- 02. 2026—2027 梯子推荐总榜 -->
    <section id="ranking-ledger" class="mp-section mp-section-paper">
      <div class="mp-wrap">
        <div class="mp-head">
          <div>
            <span class="mp-eyebrow">年度评鉴总榜</span>
            <h2 class="mp-title">2026—2027 梯子推荐完整排行榜</h2>
            <p class="mp-desc">
              按晚高峰稳定性、三网线路质量、速度表现与客服工单处理速度综合排序，支持按年付、不限时、大流量与设备筛选。
            </p>
          </div>
          <a href="/ranking/" class="mp-btn mp-btn-outline">查看榜单详解与评分标准 →</a>
        </div>
        <RankingBoard />
      </div>
    </section>

    <!-- 03. 动态品牌研究档案与筛选 -->
    <section id="brand-directory" class="mp-section">
      <div class="mp-wrap">
        <div class="mp-head">
          <div>
            <span class="mp-eyebrow">品牌数据库</span>
            <h2 class="mp-title">已核实品牌档案与多维检索</h2>
            <p class="mp-desc">
              每家品牌独立维护 JSON 档案，随时支持新增、调整顺位或下架归档，不写死数量。
            </p>
          </div>
          <a href="/brands/" class="mp-btn mp-btn-outline">浏览全部品牌档案 →</a>
        </div>
        <BrandExplorer :compact="false" />
      </div>
    </section>

    <!-- 04. 深度测评双栏专栏 -->
    <section class="mp-section mp-section-warm">
      <div class="mp-wrap">
        <div class="mp-head">
          <div>
            <span class="mp-eyebrow">深度测评</span>
            <h2 class="mp-title">编辑部实地复盘与横向拆解</h2>
          </div>
          <a href="/reviews/" class="mp-btn mp-btn-outline">进入深度测评专栏 →</a>
        </div>

        <div class="rev-broadsheet">
          <a :href="reviewItems[0].url" class="rev-feature">
            <span class="mp-badge mp-badge-vermilion">{{ reviewItems[0].tag }}</span>
            <h3>{{ reviewItems[0].title }}</h3>
            <p>{{ reviewItems[0].desc }}</p>
            <span class="rev-more">阅读完整复盘报告 →</span>
          </a>

          <ul class="rev-side">
            <li v-for="item in reviewItems.slice(1)" :key="item.url">
              <a :href="item.url" class="rev-row">
                <span class="rr-tag">{{ item.tag }}</span>
                <strong>{{ item.title }}</strong>
                <p>{{ item.desc }}</p>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- 05. 线路架构蓝图 -->
    <section class="mp-section mp-section-paper">
      <div class="mp-wrap">
        <div class="mp-head">
          <div>
            <span class="mp-eyebrow">线路架构研究</span>
            <h2 class="mp-title">中转、BGP、直连、IEPL 与 IPLC 结构图解</h2>
            <p class="mp-desc">
              一图看懂五种常见线路的真实跳数、抗拥塞能力与成本差异。
            </p>
          </div>
          <a href="/routes/" class="mp-btn mp-btn-outline">进入线路研究专题 →</a>
        </div>
        <RouteDiagram initialTab="transit" />
      </div>
    </section>

    <!-- 06. 全平台客户端目录 -->
    <section class="mp-section">
      <div class="mp-wrap">
        <div class="mp-head">
          <div>
            <span class="mp-eyebrow">全平台客户端</span>
            <h2 class="mp-title">Windows · macOS · Android · iOS · Linux 客户端指南</h2>
            <p class="mp-desc">
              按操作系统切换查看现役活跃客户端，明确标注已停止维护的历史软件（如 Clash for Windows）。
            </p>
          </div>
          <a href="/clients/" class="mp-btn mp-btn-outline">全部客户端教程 →</a>
        </div>

        <div class="os-switcher" role="tablist" aria-label="操作系统客户端切换">
          <button
            v-for="item in osList"
            :key="item.os"
            type="button"
            role="tab"
            class="os-btn"
            :aria-selected="activeOs === item.os"
            :class="{ active: activeOs === item.os }"
            @click="activeOs = item.os"
          >
            {{ item.os }}
          </button>
        </div>

        <div class="os-note-bar">
          <span>{{ osList.find((x) => x.os === activeOs)?.note }}</span>
          <a :href="osList.find((x) => x.os === activeOs)?.url">进入 {{ activeOs }} 专区 →</a>
        </div>

        <div class="tbl-shell">
          <table class="mp-table">
            <thead>
              <tr>
                <th>软件名称</th>
                <th>底层内核</th>
                <th>支持协议</th>
                <th>费用</th>
                <th>维护状态</th>
                <th>教程</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in getClientsByPlatform(activeOs)" :key="c.id">
                <td><strong>{{ c.name }}</strong></td>
                <td>{{ c.core }}</td>
                <td>{{ c.protocols.slice(0, 4).join(' / ') }}</td>
                <td>{{ c.pricing }}</td>
                <td>
                  <span class="mp-badge" :class="c.maintenanceStatus === 'archived' ? 'mp-badge-vermilion' : 'mp-badge-teal'">
                    {{ c.maintenanceStatus === 'archived' ? '已停更 · 勿下' : '活跃维护' }}
                  </span>
                </td>
                <td><a :href="c.docUrl" class="t-link">查看教程 →</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- 07. 协议与 IP 知识双栏报刊版面 -->
    <section class="mp-section mp-section-warm">
      <div class="mp-wrap two-broadsheet">
        <div>
          <span class="mp-eyebrow">协议档案</span>
          <h2 class="mp-title sub-title">主流代理协议对照表</h2>
          <div class="tbl-shell mt-16">
            <table class="mp-table compact-table">
              <thead>
                <tr>
                  <th>协议</th>
                  <th>现状</th>
                  <th>特点</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="p in protocolList" :key="p.name">
                  <td><a :href="p.url" class="t-link">{{ p.name }}</a></td>
                  <td>
                    <span class="mp-badge" :class="p.state === '已停更' ? 'mp-badge-vermilion' : 'mp-badge-teal'">
                      {{ p.state }}
                    </span>
                  </td>
                  <td>{{ p.note }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <span class="mp-eyebrow">IP 类型知识</span>
          <h2 class="mp-title sub-title">原生 IP、住宅 IP 与自检指南</h2>
          <div class="ip-stack mt-16">
            <a v-for="ip in ipNotes" :key="ip.url" :href="ip.url" class="ip-note-item">
              <h3>{{ ip.title }}</h3>
              <p>{{ ip.desc }}</p>
              <span>阅读专题 →</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 08. 全品牌折前套餐比价矩阵 -->
    <section class="mp-section mp-section-paper">
      <div class="mp-wrap">
        <div class="mp-head">
          <div>
            <span class="mp-eyebrow">价格比对</span>
            <h2 class="mp-title">六大品牌折前原价套餐横向矩阵</h2>
            <p class="mp-desc">所有价格均为核实后的打折前原价，结算页输入优惠码即可核验折后实付价。</p>
          </div>
          <a href="/brands/packages" class="mp-btn mp-btn-outline">查看 28 档完整明细 →</a>
        </div>

        <div class="tbl-shell">
          <table class="mp-table">
            <thead>
              <tr>
                <th>排名</th>
                <th>品牌</th>
                <th>专属优惠码</th>
                <th>起步月付（折前）</th>
                <th>主打年付</th>
                <th>不限时流量包</th>
                <th>高阶大流量档</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in pkgMatrix" :key="row.brand.id">
                <td><strong>#{{ row.brand.ranking }}</strong></td>
                <td><a :href="`/brands/${row.brand.slug}`" class="t-link">{{ row.brand.name }}</a></td>
                <td><code class="code-red">{{ row.brand.promotionCode }}</code></td>
                <td>{{ row.entry }}</td>
                <td>{{ row.annual }}</td>
                <td>{{ row.onetime }}</td>
                <td>{{ row.top }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- 09. 新手 5 步上手横向条 -->
    <section class="mp-section">
      <div class="mp-wrap">
        <div class="mp-head">
          <div>
            <span class="mp-eyebrow">新手指南</span>
            <h2 class="mp-title">从选型到连通的 5 个清晰步骤</h2>
          </div>
          <a href="/guides/" class="mp-btn mp-btn-outline">进入使用指南 →</a>
        </div>

        <ol class="steps-strip">
          <li v-for="s in onboardingSteps" :key="s.num">
            <a :href="s.url" class="st-box">
              <span class="st-num">{{ s.num }}</span>
              <h3>{{ s.title }}</h3>
              <p>{{ s.desc }}</p>
            </a>
          </li>
        </ol>
      </div>
    </section>

    <!-- 10. 读者高频问题 -->
    <section class="mp-section mp-section-warm">
      <div class="mp-wrap">
        <div class="mp-head">
          <div>
            <span class="mp-eyebrow">读者答疑</span>
            <h2 class="mp-title">选购与使用高频问题</h2>
          </div>
          <a href="/faq/" class="mp-btn mp-btn-outline">查看全部 FAQ →</a>
        </div>

        <div class="home-faq">
          <div v-for="(item, idx) in homeFaqs" :key="idx" class="hf-row">
            <button
              type="button"
              class="hf-q"
              :aria-expanded="openFaq === idx"
              @click="openFaq = openFaq === idx ? null : idx"
            >
              <span class="hf-n">0{{ idx + 1 }}</span>
              <span>{{ item.q }}</span>
              <span class="hf-s">{{ openFaq === idx ? '−' : '+' }}</span>
            </button>
            <div v-show="openFaq === idx" class="hf-a">
              <p>{{ item.a }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 11. 深墨黑刊物页脚（与暖纸正文形成高级收束对比） -->
    <footer class="mp-footer">
      <div class="mp-wrap ft-grid">
        <div class="ft-brand">
          <div class="ft-name">TIZIR.BLOG · 梯子评鉴专刊</div>
          <p>专注 2026—2027 梯子推荐排行榜、动态品牌档案、线路协议研究与五大平台客户端实操教程。</p>
          <p class="ft-copy">© 2026 tizir.blog · 编辑部核实更新 2026-12-20</p>
        </div>

        <div class="ft-col">
          <h4>核心榜单</h4>
          <ul>
            <li><a href="/ranking/">2026—2027 综合榜</a></li>
            <li><a href="/ranking/2026">2026 梯子推荐</a></li>
            <li><a href="/ranking/2027">2027 梯子推荐</a></li>
            <li><a href="/ranking/stable">稳定梯子推荐</a></li>
            <li><a href="/ranking/value">性价比梯子推荐</a></li>
          </ul>
        </div>

        <div class="ft-col">
          <h4>线路与协议</h4>
          <ul>
            <li><a href="/routes/transit">中转线路详解</a></li>
            <li><a href="/routes/bgp">BGP 多线指南</a></li>
            <li><a href="/routes/iepl-vs-iplc">IEPL 与 IPLC 区别</a></li>
            <li><a href="/routes/ip-types">原生与住宅 IP</a></li>
            <li><a href="/protocols/">代理协议专题</a></li>
          </ul>
        </div>

        <div class="ft-col">
          <h4>客户端与指南</h4>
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
.mt-16 {
  margin-top: 16px;
}

.sub-title {
  font-size: clamp(1.35rem, 2.2vw, 1.75rem);
}

/* 04. 深度测评双栏 */
.rev-broadsheet {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
  gap: 28px;
}

.rev-feature {
  background-color: var(--bg-ink);
  color: var(--text-on-ink);
  padding: 32px;
  text-decoration: none;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.rev-feature h3 {
  font-family: var(--font-serif);
  margin: 18px 0 12px;
  font-size: 1.55rem;
  font-weight: 900;
  line-height: 1.3;
  color: #fffdf9;
}

.rev-feature p {
  margin: 0 0 24px;
  font-size: 14.5px;
  line-height: 1.75;
  color: #cfc9bd;
}

.rev-more {
  font-size: 13.5px;
  font-weight: 700;
  color: #f48c77;
}

.rev-side {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 2px solid var(--border-ink);
}

.rev-side li {
  border-bottom: 1px solid var(--border-strong);
}

.rev-row {
  display: block;
  padding: 16px 4px;
  text-decoration: none;
}

.rr-tag {
  font-size: 11.5px;
  font-weight: 800;
  color: var(--accent-teal);
}

.rev-row strong {
  display: block;
  margin: 4px 0;
  font-size: 15.5px;
  color: var(--text-main);
}

.rev-row:hover strong {
  color: var(--accent-vermilion);
}

.rev-row p {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-secondary);
}

/* 06 & 07 & 08. 暖纸表格与平台切换 */
.os-switcher {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.os-btn {
  padding: 8px 18px;
  border-radius: 3px;
  border: 1.5px solid var(--border-ink);
  background-color: var(--bg-surface);
  color: var(--text-main);
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
}

.os-btn.active {
  background-color: var(--accent-vermilion);
  border-color: var(--accent-vermilion);
  color: #fffdf9;
}

.os-note-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 11px 16px;
  background-color: var(--bg-subtle);
  border: 1px solid var(--border-strong);
  border-bottom: none;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.os-note-bar a {
  font-weight: 700;
  color: var(--accent-teal);
  text-decoration: none;
}

.tbl-shell {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  background-color: var(--bg-surface);
  border-top: 2px solid var(--border-ink);
  border-bottom: 2px solid var(--border-ink);
}

.mp-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 680px;
}

.compact-table {
  min-width: 440px;
}

.mp-table th {
  text-align: left;
  padding: 12px 14px;
  font-size: 12.5px;
  font-weight: 800;
  color: var(--text-secondary);
  background-color: var(--bg-subtle);
  border-bottom: 1px solid var(--border-strong);
  white-space: nowrap;
}

.mp-table td {
  padding: 13px 14px;
  font-size: 13.5px;
  color: var(--text-main);
  border-bottom: 1px solid var(--border);
}

.t-link {
  color: var(--accent-teal);
  font-weight: 700;
  text-decoration: none;
}

.t-link:hover {
  color: var(--accent-vermilion);
  text-decoration: underline;
}

.code-red {
  font-family: var(--font-mono);
  font-weight: 700;
  color: var(--accent-vermilion);
}

/* 07. 双栏报刊 */
.two-broadsheet {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.9fr);
  gap: 32px;
  align-items: start;
}

.ip-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.ip-note-item {
  display: block;
  padding: 18px 20px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-left: 4px solid var(--accent-teal);
  text-decoration: none;
}

.ip-note-item h3 {
  font-family: var(--font-serif);
  margin: 0 0 6px;
  font-size: 1.08rem;
  font-weight: 800;
  color: var(--text-main);
}

.ip-note-item p {
  margin: 0 0 8px;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.ip-note-item span {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--accent-vermilion);
}

/* 09. 五步上手横向条 */
.steps-strip {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
}

.st-box {
  display: block;
  height: 100%;
  box-sizing: border-box;
  padding: 20px 18px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-top: 3px solid var(--border-ink);
  text-decoration: none;
}

.st-box:hover {
  border-top-color: var(--accent-vermilion);
}

.st-num {
  display: block;
  font-family: var(--font-serif);
  font-size: 1.6rem;
  font-weight: 900;
  color: var(--accent-vermilion);
  margin-bottom: 8px;
}

.st-box h3 {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 800;
  color: var(--text-main);
}

.st-box p {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-secondary);
}

/* 10. FAQ */
.home-faq {
  background-color: var(--bg-surface);
  border-top: 2px solid var(--border-ink);
  border-bottom: 2px solid var(--border-ink);
}

.hf-row {
  border-bottom: 1px solid var(--border);
}

.hf-row:last-child {
  border-bottom: none;
}

.hf-q {
  width: 100%;
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr) 24px;
  align-items: center;
  gap: 10px;
  padding: 16px 18px;
  background: transparent;
  border: none;
  text-align: left;
  font-size: 15.5px;
  font-weight: 700;
  color: var(--text-main);
  cursor: pointer;
}

.hf-n,
.hf-s {
  font-family: var(--font-mono);
  color: var(--accent-vermilion);
  font-weight: 800;
}

.hf-s {
  text-align: right;
  font-size: 18px;
}

.hf-a {
  padding: 0 22px 18px 64px;
}

.hf-a p {
  margin: 0;
  font-size: 14px;
  line-height: 1.75;
  color: var(--text-secondary);
}

/* 11. 深墨黑刊物页脚 */
.mp-footer {
  background-color: var(--bg-ink);
  color: var(--text-on-ink);
  padding: 54px 0 62px;
}

.ft-grid {
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr 1fr;
  gap: 32px;
}

.ft-name {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 900;
  color: #fffdf9;
  margin-bottom: 10px;
}

.ft-brand p {
  margin: 0 0 10px;
  font-size: 13.5px;
  line-height: 1.65;
  color: #b7b1a5;
}

.ft-copy {
  font-size: 12px !important;
  color: #827c71 !important;
}

.ft-col h4 {
  margin: 0 0 12px;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #f48c77;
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
  color: #d6d0c4;
  text-decoration: none;
}

.ft-col a:hover {
  color: #fffdf9;
  text-decoration: underline;
}

@media (max-width: 960px) {
  .rev-broadsheet,
  .two-broadsheet,
  .ft-grid {
    grid-template-columns: 1fr;
  }
  .steps-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 580px) {
  .steps-strip {
    grid-template-columns: 1fr;
  }
  .hf-a {
    padding: 0 16px 16px 16px;
  }
}
</style>
