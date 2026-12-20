<script setup lang="ts">
import { ref, computed } from 'vue'
import RankingBoard from './RankingBoard.vue'
import { visibleBrands, allPackages, getClientsByPlatform } from '@data/index'

const activeFeed = ref<'全部' | '深度测评' | '线路与IP' | '协议科普' | '客户端' | '选购排障'>('全部')
const activeOs = ref<'Windows' | 'macOS' | 'Android' | 'iOS' | 'Linux'>('Windows')
const openFaq = ref<number | null>(0)

const feedTabs = ['全部', '深度测评', '线路与IP', '协议科普', '客户端', '选购排障'] as const
const osTabs = ['Windows', 'macOS', 'Android', 'iOS', 'Linux'] as const

const articles = [
  { cat: '深度测评', date: '2026-12-20', title: '2026—2027 梯子深度测评总览：为什么光年梯第一、极连云第二', desc: '不拿单价和虚标流量排座次，从晚高峰稳不稳、三网线路、速度手感和工单回复四个维度复盘六家。', url: '/reviews/' },
  { cat: '深度测评', date: '2026-12-20', title: '单品牌逐家拆解：买前六步验货法与真实优缺点', desc: '逐一拆开光年梯、极连云、快狸、速界、边缘节点、可信云的套餐账本与适用场景。', url: '/reviews/single-brand' },
  { cat: '深度测评', date: '2026-12-20', title: '月付和年付到底怎么选？现金流与防跑路权衡', desc: '什么情况直接买 89 元/96 元小年付，什么情况必须按月付费留后路。', url: '/comparison/monthly-vs-yearly' },
  { cat: '线路与IP', date: '2026-12-20', title: '中转梯子和直连梯子区别：普通宽带晚高峰差多少', desc: '解释国内三网晚高峰拥塞的根源，以及中转入口到底省了哪段绕路。', url: '/routes/transit-vs-direct' },
  { cat: '线路与IP', date: '2026-12-20', title: 'IEPL 和 IPLC 专线区别：普通人有必要多花钱吗', desc: '从二层以太网与硬管道的成本账讲清专线真相，顺便拆穿市场上的伪专线套路。', url: '/routes/iepl-vs-iplc' },
  { cat: '线路与IP', date: '2026-12-20', title: '原生 IP、家宽住宅 IP 与机房 IP 怎么自己查验', desc: '不听商家口头宣传，用 ASN 和路由工具五分钟自检节点真实 IP 属性。', url: '/routes/ip-types' },
  { cat: '协议科普', date: '2026-12-20', title: 'VLESS 和 VMess 区别：为什么现在优先选 VLESS', desc: '砍掉双重加密、解决系统时钟差 90 秒断网，以及 Reality 的实际意义。', url: '/protocols/vless-vs-vmess' },
  { cat: '协议科普', date: '2026-12-20', title: 'Hysteria2 协议指南：弱网提速与运营商 UDP 限速坑', desc: '什么时候 Hysteria2 救命，什么时候开它反而被省网限速和手机发烫。', url: '/protocols/hysteria2' },
  { cat: '客户端', date: '2026-12-20', title: 'Clash Verge Rev 教程：Windows / Mac 安装与订阅导入', desc: 'Clash for Windows 已停更，桌面端直接迁移到 Verge Rev 的完整设置步骤。', url: '/clients/clash-verge-rev' },
  { cat: '客户端', date: '2026-12-20', title: 'Shadowrocket 小火箭 iOS 订阅与分流设置', desc: '外区 Apple ID 防锁机提醒、真连接测速与避免国内 App 绕路的配置方法。', url: '/clients/shadowrocket' },
  { cat: '客户端', date: '2026-12-20', title: 'v2rayNG 与 FlClash 安卓客户端对比与防杀后台', desc: '轻度省电选 v2rayNG 还是规则统一选 FlClash，附国产手机保活设置。', url: '/comparison/v2rayng-vs-flclash' },
  { cat: '选购排障', date: '2026-12-20', title: '梯子晚高峰为什么会卡？先查本地还是先换线', desc: '三步分清是自家 Wi-Fi / DNS / 端口冲突，还是运营商国际出口拥塞。', url: '/knowledge/peak-hour-lag' },
  { cat: '选购排障', date: '2026-12-20', title: '梯子订阅失效、更新失败怎么办', desc: '系统时间偏差、订阅域名被墙、UA 拦截与旧版客户端格式不兼容排查。', url: '/knowledge/subscription-expired' }
]

const filteredArticles = computed(() =>
  activeFeed.value === '全部' ? articles : articles.filter((a) => a.cat === activeFeed.value)
)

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

const homeFaqs = [
  {
    q: '光年梯和极连云凭什么排前两名？',
    a: '排序没只看起步价或流量数字。日常用得久了就知道，晚高峰稳不稳、三网线路绕不绕、打开网页视频快不快、出问题发工单客服回得快不快，这四点最实在。光年梯和极连云在这几块最省心，加上 89 元/年（月 50G）、89 元 200G 不限时和 96 元/年（月 60G）几个方案很贴合普通人用量。'
  },
  {
    q: '表里写的价格是折前还是折后？',
    a: '全部是打折前官方原价。结账时填对应优惠码就能看到实时折扣：光年梯 GNT80、极连云 JLY888、快狸 kl888、速界 sujie888、边缘节点 xk808、可信云 kxy80。'
  },
  {
    q: 'Clash for Windows 还能下载用吗？',
    a: '别用了。原作者早在 2023 年底就停止维护并删库了，网上很多所谓下载站夹带私货。电脑端直接用开源活跃的 Clash Verge Rev 或 v2rayN。'
  }
]
</script>

<template>
  <div class="blog-home">
    <div class="blog-shell blog-layout">
      <!-- 左侧主栏：真实博客内容流 -->
      <main class="blog-main">
        <!-- 紧凑直接的博客页头，无花哨 Hero -->
        <header class="blog-intro">
          <h1>2026—2027 梯子推荐排行榜</h1>
          <p>
            这里长期记录 2026—2027 年几家常见梯子服务的真实套餐原价、线路特点和全平台客户端教程。排座次不唯低价论，更看重晚高峰稳不稳、速度快不快以及客服工单处理效率。
          </p>
          <div class="intro-links">
            <a href="/ranking/">完整榜单说明</a>
            <a href="/brands/packages">28 档折前套餐表</a>
            <a href="/brands/filter">按条件筛品牌</a>
            <a href="/guides/beginner-tutorial">新手上手教程</a>
          </div>
        </header>

        <!-- 1. 综合排行榜 -->
        <section class="blog-block">
          <div class="block-head">
            <h2>六大核实品牌综合排行</h2>
            <a href="/ranking/">查看评选标准 →</a>
          </div>
          <RankingBoard />
        </section>

        <!-- 2. 最新评测与技术文章流（核心博客形态） -->
        <section class="blog-block">
          <div class="block-head">
            <h2>评测、线路与客户端文章</h2>
            <a href="/knowledge/">全部技术文章 →</a>
          </div>

          <div class="feed-tabs" role="tablist" aria-label="文章分类筛选">
            <button
              v-for="tab in feedTabs"
              :key="tab"
              type="button"
              role="tab"
              class="ft-btn"
              :class="{ active: activeFeed === tab }"
              @click="activeFeed = tab"
            >
              {{ tab }}
            </button>
          </div>

          <ul class="post-feed">
            <li v-for="art in filteredArticles" :key="art.url" class="post-item">
              <div class="post-meta">
                <span class="post-cat">{{ art.cat }}</span>
                <span>{{ art.date }}</span>
              </div>
              <h3><a :href="art.url">{{ art.title }}</a></h3>
              <p>{{ art.desc }}</p>
            </li>
          </ul>
        </section>

        <!-- 3. 折前原价套餐速查表 -->
        <section class="blog-block">
          <div class="block-head">
            <h2>六家折前原价速查</h2>
            <a href="/brands/packages">看完整 28 档明细 →</a>
          </div>
          <div class="simple-table-wrap">
            <table class="simple-table">
              <thead>
                <tr>
                  <th>排名</th>
                  <th>品牌</th>
                  <th>优惠码</th>
                  <th>起步月付</th>
                  <th>主打年付</th>
                  <th>不限时包</th>
                  <th>高阶档</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in pkgMatrix" :key="row.brand.id">
                  <td>{{ row.brand.ranking }}</td>
                  <td><a :href="`/brands/${row.brand.slug}`">{{ row.brand.name }}</a></td>
                  <td><code>{{ row.brand.promotionCode }}</code></td>
                  <td>{{ row.entry }}</td>
                  <td>{{ row.annual }}</td>
                  <td>{{ row.onetime }}</td>
                  <td>{{ row.top }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- 4. 常用客户端速查 -->
        <section class="blog-block">
          <div class="block-head">
            <h2>常用客户端速查</h2>
            <a href="/clients/">全部客户端教程 →</a>
          </div>
          <div class="feed-tabs">
            <button
              v-for="os in osTabs"
              :key="os"
              type="button"
              class="ft-btn"
              :class="{ active: activeOs === os }"
              @click="activeOs = os"
            >
              {{ os }}
            </button>
          </div>
          <ul class="client-list">
            <li v-for="c in getClientsByPlatform(activeOs)" :key="c.id" class="client-row">
              <div>
                <a :href="c.docUrl" class="cl-name">{{ c.name }}</a>
                <span v-if="c.maintenanceStatus === 'archived'" class="cl-warn">已停更，别下载</span>
                <p class="cl-desc">{{ c.summary }}</p>
              </div>
              <a :href="c.docUrl" class="cl-go">教程 →</a>
            </li>
          </ul>
        </section>

        <!-- 5. 常见问题 -->
        <section class="blog-block">
          <div class="block-head">
            <h2>常见问题</h2>
            <a href="/faq/">更多问题 →</a>
          </div>
          <div class="simple-faq">
            <div v-for="(item, idx) in homeFaqs" :key="idx" class="sf-row">
              <button
                type="button"
                class="sf-q"
                :aria-expanded="openFaq === idx"
                @click="openFaq = openFaq === idx ? null : idx"
              >
                <span>{{ item.q }}</span>
                <span>{{ openFaq === idx ? '−' : '+' }}</span>
              </button>
              <div v-show="openFaq === idx" class="sf-a">
                <p>{{ item.a }}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <!-- 右侧经典博客边栏 -->
      <aside class="blog-sidebar" aria-label="侧边快捷导航">
        <div class="side-box">
          <h3>前三名快捷直达</h3>
          <ul class="side-brands">
            <li v-for="b in visibleBrands.slice(0, 3)" :key="b.id">
              <div class="sb-top">
                <a :href="`/brands/${b.slug}`"><strong>{{ b.ranking }}. {{ b.name }}</strong></a>
                <code>{{ b.promotionCode }}</code>
              </div>
              <div class="sb-links">
                <a :href="`/brands/${b.slug}`">评测档案</a>
                <a
                  v-if="b.registerUrl"
                  :href="b.registerUrl"
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                >
                  官方入口 ↗
                </a>
              </div>
            </li>
          </ul>
        </div>

        <div class="side-box">
          <h3>热门专题</h3>
          <ul class="side-links">
            <li><a href="/ranking/2026">2026 梯子推荐指南</a></li>
            <li><a href="/ranking/2027">2027 长期稳妥参考</a></li>
            <li><a href="/comparison/monthly-vs-yearly">月付和年付哪个更划算</a></li>
            <li><a href="/routes/transit-vs-direct">中转线路和直连区别</a></li>
            <li><a href="/routes/iepl-vs-iplc">IEPL 和 IPLC 专线区别</a></li>
            <li><a href="/routes/ip-types">原生 IP 与住宅 IP 辨别</a></li>
            <li><a href="/clients/clash-verge-rev">Clash Verge Rev 使用教程</a></li>
            <li><a href="/clients/shadowrocket">Shadowrocket 小火箭教程</a></li>
            <li><a href="/clients/linux/ubuntu-guide">Ubuntu / Linux 订阅导入</a></li>
          </ul>
        </div>

        <div class="side-box">
          <h3>关于本站</h3>
          <p class="side-about">
            tizir.blog 是一个长期维护的中文网络技术与梯子选型博客。所有套餐标注折前原价，已停更客户端（如 Clash for Windows、ClashX、SSR）均明确提醒，不编造虚高测速。
          </p>
          <a href="/faq/editorial-policy" class="side-more">阅读编辑原则 →</a>
        </div>
      </aside>
    </div>

    <!-- 干净克制的浅灰页脚 -->
    <footer class="clean-footer">
      <div class="blog-shell cf-inner">
        <span>© 2026 tizir.blog · 2026—2027 梯子推荐与网络技术指南</span>
        <div class="cf-links">
          <a href="/ranking/">排行榜</a>
          <a href="/brands/">品牌库</a>
          <a href="/routes/">线路</a>
          <a href="/protocols/">协议</a>
          <a href="/clients/">客户端</a>
          <a href="/faq/editorial-policy">关于本站</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.blog-home {
  background-color: #ffffff;
}

.blog-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 40px;
  padding-top: 32px;
  padding-bottom: 56px;
  align-items: start;
}

.blog-intro {
  padding-bottom: 22px;
  margin-bottom: 28px;
  border-bottom: 1px solid var(--line);
}

.blog-intro h1 {
  margin: 0 0 10px;
  font-size: clamp(1.7rem, 3vw, 2.15rem);
  font-weight: 800;
  color: var(--ink-1);
  line-height: 1.25;
}

.blog-intro p {
  margin: 0 0 14px;
  font-size: 15px;
  line-height: 1.75;
  color: var(--ink-2);
}

.intro-links {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 13.5px;
  font-weight: 600;
}

.intro-links a {
  color: var(--link);
  text-decoration: none;
}

.intro-links a:hover {
  text-decoration: underline;
}

.blog-block {
  margin-bottom: 40px;
}

.block-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.block-head h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--ink-1);
}

.block-head a {
  font-size: 13px;
  color: var(--link);
  text-decoration: none;
}

.block-head a:hover {
  text-decoration: underline;
}

.feed-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}

.ft-btn {
  padding: 5px 12px;
  border-radius: 4px;
  border: 1px solid var(--line);
  background-color: #ffffff;
  color: var(--ink-2);
  font-size: 13px;
  cursor: pointer;
}

.ft-btn.active {
  background-color: var(--ink-1);
  border-color: var(--ink-1);
  color: #ffffff;
  font-weight: 600;
}

.post-feed {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--line);
}

.post-item {
  padding: 16px 0;
  border-bottom: 1px solid var(--line);
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: var(--ink-4);
  margin-bottom: 5px;
}

.post-cat {
  color: var(--link);
  font-weight: 600;
}

.post-item h3 {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.4;
}

.post-item h3 a {
  color: var(--ink-1);
  text-decoration: none;
}

.post-item h3 a:hover {
  color: var(--link);
}

.post-item p {
  margin: 0;
  font-size: 14px;
  line-height: 1.65;
  color: var(--ink-3);
}

.simple-table-wrap {
  overflow-x: auto;
  border: 1px solid var(--line);
  border-radius: 6px;
}

.simple-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 600px;
  font-size: 13.5px;
}

.simple-table th {
  text-align: left;
  padding: 10px 12px;
  background-color: var(--bg-muted);
  color: var(--ink-1);
  font-weight: 600;
  border-bottom: 1px solid var(--line);
  white-space: nowrap;
}

.simple-table td {
  padding: 10px 12px;
  border-bottom: 1px solid var(--line);
  color: var(--ink-2);
}

.simple-table tr:last-child td {
  border-bottom: none;
}

.simple-table a {
  color: var(--link);
  font-weight: 600;
  text-decoration: none;
}

.simple-table code {
  font-family: var(--font-mono);
  color: var(--accent-red);
  font-size: 12.5px;
}

.client-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--line);
}

.client-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  padding: 13px 0;
  border-bottom: 1px solid var(--line);
}

.cl-name {
  font-size: 15px;
  font-weight: 700;
  color: var(--ink-1);
  text-decoration: none;
  margin-right: 8px;
}

.cl-name:hover {
  color: var(--link);
}

.cl-warn {
  font-size: 11.5px;
  color: var(--accent-red);
  background-color: #fef2f2;
  padding: 1px 6px;
  border-radius: 3px;
}

.cl-desc {
  margin: 4px 0 0;
  font-size: 13.5px;
  color: var(--ink-3);
}

.cl-go {
  font-size: 13px;
  color: var(--link);
  text-decoration: none;
  white-space: nowrap;
}

.simple-faq {
  border-top: 1px solid var(--line);
}

.sf-row {
  border-bottom: 1px solid var(--line);
}

.sf-q {
  width: 100%;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 0;
  border: none;
  background: transparent;
  text-align: left;
  font-size: 15px;
  font-weight: 600;
  color: var(--ink-1);
  cursor: pointer;
}

.sf-a {
  padding-bottom: 14px;
}

.sf-a p {
  margin: 0;
  font-size: 14px;
  line-height: 1.72;
  color: var(--ink-2);
}

/* 右侧经典博客边栏 */
.blog-sidebar {
  position: sticky;
  top: 76px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.side-box {
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background-color: var(--bg-muted);
}

.side-box h3 {
  margin: 0 0 12px;
  font-size: 14.5px;
  font-weight: 700;
  color: var(--ink-1);
}

.side-brands {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.side-brands li {
  padding-bottom: 11px;
  border-bottom: 1px solid var(--line);
}

.side-brands li:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.sb-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
  font-size: 14px;
}

.sb-top a {
  color: var(--ink-1);
  text-decoration: none;
}

.sb-top code {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent-red);
}

.sb-links {
  display: flex;
  gap: 12px;
  font-size: 12.5px;
}

.sb-links a {
  color: var(--link);
  text-decoration: none;
}

.side-links {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.side-links a {
  font-size: 13.5px;
  color: var(--ink-2);
  text-decoration: none;
}

.side-links a:hover {
  color: var(--link);
  text-decoration: underline;
}

.side-about {
  margin: 0 0 10px;
  font-size: 13px;
  line-height: 1.68;
  color: var(--ink-3);
}

.side-more {
  font-size: 13px;
  font-weight: 600;
  color: var(--link);
  text-decoration: none;
}

.clean-footer {
  background-color: var(--bg-muted);
  border-top: 1px solid var(--line);
  padding: 24px 0;
  font-size: 13px;
  color: var(--ink-3);
}

.cf-inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.cf-links {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.cf-links a {
  color: var(--ink-3);
  text-decoration: none;
}

.cf-links a:hover {
  color: var(--link);
}

@media (max-width: 920px) {
  .blog-layout {
    grid-template-columns: 1fr;
    gap: 28px;
  }
  .blog-sidebar {
    position: static;
  }
}
</style>
