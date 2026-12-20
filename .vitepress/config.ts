import { defineConfig, type HeadConfig } from 'vitepress'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const SITE_URL = 'https://tizir.blog'
const SITE_NAME = 'tizir.blog'
const DEFAULT_TITLE = '2026—2027梯子推荐排行榜｜稳定梯子、品牌测评与客户端指南'
const DEFAULT_DESC =
  'tizir.blog 提供 2026—2027 梯子推荐排行榜、动态品牌档案数据库、中转/BGP/IEPL/IPLC 线路与协议解析，以及 Windows、macOS、Android、iOS、Linux 全平台客户端使用指南。'

function normalizeCanonicalPath(relativePath: string): string {
  const clean = relativePath
    .replace(/\\/g, '/')
    .replace(/(^|\/)index\.md$/, '$1')
    .replace(/\.md$/, '')
  if (!clean) return '/'
  return clean.startsWith('/') ? clean : `/${clean}`
}

const SECTION_LABELS: Record<string, string> = {
  ranking: '梯子排行榜',
  brands: '梯子品牌库',
  reviews: '深度测评',
  comparison: '品牌与方案对比',
  routes: '线路与IP专题',
  protocols: '协议知识专题',
  clients: '客户端中心',
  windows: 'Windows',
  macos: 'macOS',
  android: 'Android',
  ios: 'iOS',
  linux: 'Linux',
  guides: '使用教程',
  knowledge: '网络知识库',
  faq: '高频问题'
}

export default defineConfig({
  srcDir: 'docs',
  outDir: './.vitepress/dist',
  cacheDir: './.vitepress/cache',
  cleanUrls: true,
  lang: 'zh-CN',
  title: SITE_NAME,
  titleTemplate: ':title｜tizir.blog',
  description: DEFAULT_DESC,
  lastUpdated: true,
  appearance: false,
  metaChunk: true,

  vite: {
    publicDir: path.resolve(__dirname, '../public'),
    resolve: {
      alias: {
        '@data': path.resolve(__dirname, '../data'),
        '@theme': path.resolve(__dirname, './theme')
      }
    }
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#f8f9fc' }],
    ['meta', { name: 'robots', content: 'index,follow,max-image-preview:large,max-snippet:-1' }],
    ['meta', { property: 'og:site_name', content: 'tizir.blog｜2026—2027梯子推荐排行榜' }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }]
  ],

  transformHead({ pageData }) {
    const heads: HeadConfig[] = []
    if (pageData.isNotFound) {
      heads.push(['meta', { name: 'robots', content: 'noindex,follow' }])
      return heads
    }

    const fm = pageData.frontmatter || {}
    const canonicalPath = normalizeCanonicalPath(pageData.relativePath)
    const canonicalUrl = `${SITE_URL}${canonicalPath}`
    const pageTitle = fm.seoTitle || (canonicalPath === '/' ? DEFAULT_TITLE : `${pageData.title}｜tizir.blog`)
    const pageDesc = fm.description || pageData.description || DEFAULT_DESC
    const ogImage = fm.ogImage
      ? fm.ogImage.startsWith('http')
        ? fm.ogImage
        : `${SITE_URL}${fm.ogImage}`
      : `${SITE_URL}/og-cover.svg`
    const ogType = canonicalPath === '/' ? 'website' : 'article'
    const updatedIso = fm.dateUpdated || '2026-12-20'

    heads.push(['link', { rel: 'canonical', href: canonicalUrl }])
    heads.push(['meta', { property: 'og:type', content: ogType }])
    heads.push(['meta', { property: 'og:title', content: pageTitle }])
    heads.push(['meta', { property: 'og:description', content: pageDesc }])
    heads.push(['meta', { property: 'og:url', content: canonicalUrl }])
    heads.push(['meta', { property: 'og:image', content: ogImage }])
    heads.push(['meta', { name: 'twitter:title', content: pageTitle }])
    heads.push(['meta', { name: 'twitter:description', content: pageDesc }])
    heads.push(['meta', { name: 'twitter:image', content: ogImage }])

    // JSON-LD: Organization & WebSite on every page
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'tizir.blog',
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/favicon.svg`
        },
        description: '2026—2027 梯子推荐与网络技术指南数字编辑部'
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'tizir.blog',
        inLanguage: 'zh-CN',
        publisher: { '@id': `${SITE_URL}/#organization` }
      }
    ]

    // BreadcrumbList
    const segments = canonicalPath.split('/').filter(Boolean)
    const breadcrumbItems: Array<Record<string, unknown>> = [
      {
        '@type': 'ListItem',
        position: 1,
        name: '首页',
        item: `${SITE_URL}/`
      }
    ]
    let accPath = ''
    segments.forEach((seg, idx) => {
      accPath += `/${seg}`
      const isLast = idx === segments.length - 1
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: idx + 2,
        name: isLast ? pageData.title || SECTION_LABELS[seg] || seg : SECTION_LABELS[seg] || seg,
        item: isLast ? canonicalUrl : `${SITE_URL}${accPath}/`
      })
    })
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems
    })

    // Article schema for non-home pages
    if (canonicalPath !== '/') {
      graph.push({
        '@type': 'Article',
        headline: fm.h1 || pageData.title,
        description: pageDesc,
        inLanguage: 'zh-CN',
        mainEntityOfPage: canonicalUrl,
        image: [ogImage],
        datePublished: fm.datePublished || '2026-12-20',
        dateModified: updatedIso,
        author: {
          '@type': 'Organization',
          name: 'tizir.blog 编辑部',
          url: SITE_URL
        },
        publisher: { '@id': `${SITE_URL}/#organization` }
      })
    }

    // ItemList schema for homepage / ranking / brands pages
    if (Array.isArray(fm.itemList) && fm.itemList.length > 0) {
      graph.push({
        '@type': 'ItemList',
        name: fm.itemListName || pageData.title,
        itemListElement: fm.itemList.map((item: { name: string; url: string }, index: number) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          url: item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url}`
        }))
      })
    }

    // FAQPage schema ONLY when frontmatter contains real FAQ entries rendered on the page
    if (Array.isArray(fm.faq) && fm.faq.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: fm.faq.map((entry: { q: string; a: string }) => ({
          '@type': 'Question',
          name: entry.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: entry.a
          }
        }))
      })
    }

    heads.push([
      'script',
      { type: 'application/ld+json' },
      JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
    ])

    return heads
  },

  themeConfig: {
    siteTitle: 'tizir.blog',
    logo: { src: '/favicon.svg', alt: 'tizir.blog 标志' },
    outline: { level: [2, 3], label: '本文目录' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    lastUpdated: { text: '最后更新' },
    returnToTopLabel: '返回顶部',
    sidebarMenuLabel: '栏目目录',
    nav: [
      { text: '首页', link: '/' },
      {
        text: '梯子排行榜',
        items: [
          { text: '2026—2027综合榜', link: '/ranking/' },
          { text: '2026梯子推荐', link: '/ranking/2026' },
          { text: '2027梯子推荐', link: '/ranking/2027' },
          { text: '稳定梯子推荐', link: '/ranking/stable' },
          { text: '高速梯子推荐', link: '/ranking/fast' },
          { text: '便宜梯子推荐', link: '/ranking/cheap' },
          { text: '性价比梯子推荐', link: '/ranking/value' },
          { text: '排行榜评选标准', link: '/ranking/criteria' }
        ]
      },
      {
        text: '梯子品牌库',
        items: [
          { text: '全部品牌', link: '/brands/' },
          { text: '第1名：光年梯', link: '/brands/brand-01' },
          { text: '第2名：极连云', link: '/brands/brand-02' },
          { text: '第3名：快狸', link: '/brands/brand-03' },
          { text: '第4名：速界', link: '/brands/brand-04' },
          { text: '第5名：边缘节点', link: '/brands/brand-05' },
          { text: '第6名：可信云', link: '/brands/brand-06' },
          { text: '套餐对比', link: '/brands/packages' },
          { text: '品牌筛选', link: '/brands/filter' }
        ]
      },
      {
        text: '深度测评',
        items: [
          { text: '测评总览', link: '/reviews/' },
          { text: '单品牌测评', link: '/reviews/single-brand' },
          { text: '品牌横向对比', link: '/reviews/horizontal' },
          { text: '长期使用分析', link: '/reviews/long-term' },
          { text: '套餐分析', link: '/reviews/package-analysis' },
          { text: '对比专题中心', link: '/comparison/' }
        ]
      },
      {
        text: '线路与协议',
        items: [
          { text: '线路与IP总览', link: '/routes/' },
          { text: '中转线路', link: '/routes/transit' },
          { text: 'BGP线路', link: '/routes/bgp' },
          { text: '直连线路', link: '/routes/direct' },
          { text: 'IEPL', link: '/routes/iepl' },
          { text: 'IPLC', link: '/routes/iplc' },
          { text: '原生/家宽/住宅IP', link: '/routes/ip-types' },
          { text: '协议专题总览', link: '/protocols/' },
          { text: 'SS / Shadowsocks', link: '/protocols/ss' },
          { text: 'SSR 协议现状', link: '/protocols/ssr' },
          { text: 'V2Ray / Xray', link: '/protocols/v2ray' },
          { text: 'Trojan', link: '/protocols/trojan' },
          { text: 'Hysteria2', link: '/protocols/hysteria2' },
          { text: 'TUIC', link: '/protocols/tuic' }
        ]
      },
      {
        text: '客户端中心',
        items: [
          { text: '全部客户端', link: '/clients/' },
          { text: 'Windows', link: '/clients/windows/' },
          { text: 'macOS', link: '/clients/macos/' },
          { text: 'Android', link: '/clients/android/' },
          { text: 'iOS', link: '/clients/ios/' },
          { text: 'Linux', link: '/clients/linux/' },
          { text: 'Clash / Verge Rev', link: '/clients/clash-verge-rev' },
          { text: 'Shadowrocket', link: '/clients/shadowrocket' },
          { text: 'V2RayN', link: '/clients/v2rayn' },
          { text: 'v2rayNG', link: '/clients/v2rayng' },
          { text: 'Quantumult X', link: '/clients/quantumult-x' },
          { text: 'Stash', link: '/clients/stash' },
          { text: 'sing-box', link: '/clients/sing-box' }
        ]
      },
      {
        text: '使用教程',
        items: [
          { text: '教程总览', link: '/guides/' },
          { text: '梯子选购指南', link: '/guides/how-to-choose' },
          { text: '梯子购买指南', link: '/guides/how-to-buy' },
          { text: '新手使用教程', link: '/guides/beginner-tutorial' },
          { text: '订阅导入指南', link: '/guides/subscription-import' },
          { text: '流量倍率说明', link: '/guides/traffic-multiplier' },
          { text: '多设备同时使用', link: '/guides/device-limit' },
          { text: '品牌可靠性判断', link: '/guides/reliability-check' }
        ]
      },
      {
        text: '网络知识库',
        items: [
          { text: '知识库总览', link: '/knowledge/' },
          { text: '梯子和VPN区别', link: '/knowledge/ladder-vs-vpn' },
          { text: '节点IP类型检测', link: '/knowledge/ip-check' },
          { text: '晚高峰卡顿排查', link: '/knowledge/peak-hour-lag' },
          { text: '连接失败排查', link: '/knowledge/connection-failed' },
          { text: '订阅失效处理', link: '/knowledge/subscription-expired' },
          { text: '高频问题 FAQ', link: '/faq/' },
          { text: '关于与编辑原则', link: '/faq/editorial-policy' }
        ]
      }
    ],
    sidebar: {
      '/ranking/': [
        {
          text: '梯子排行榜',
          items: [
            { text: '2026—2027综合排行榜', link: '/ranking/' },
            { text: '2026梯子推荐', link: '/ranking/2026' },
            { text: '2027梯子推荐', link: '/ranking/2027' },
            { text: '稳定梯子推荐', link: '/ranking/stable' },
            { text: '高速梯子推荐', link: '/ranking/fast' },
            { text: '便宜梯子推荐', link: '/ranking/cheap' },
            { text: '性价比梯子推荐', link: '/ranking/value' },
            { text: '排行榜评选标准', link: '/ranking/criteria' }
          ]
        }
      ],
      '/brands/': [
        {
          text: '梯子品牌数据库',
          items: [
            { text: '全部品牌档案', link: '/brands/' },
            { text: '套餐横向对比', link: '/brands/packages' },
            { text: '多维品牌筛选', link: '/brands/filter' },
            { text: '第1名：光年梯（GNT80）', link: '/brands/brand-01' },
            { text: '第2名：极连云（JLY888）', link: '/brands/brand-02' },
            { text: '第3名：快狸（kl888）', link: '/brands/brand-03' },
            { text: '第4名：速界（sujie888）', link: '/brands/brand-04' },
            { text: '第5名：边缘节点（xk808）', link: '/brands/brand-05' },
            { text: '第6名：可信云（kxy80）', link: '/brands/brand-06' }
          ]
        }
      ],
      '/reviews/': [
        {
          text: '深度测评',
          items: [
            { text: '测评总览', link: '/reviews/' },
            { text: '单品牌测评框架', link: '/reviews/single-brand' },
            { text: '品牌横向对比方法', link: '/reviews/horizontal' },
            { text: '长期使用稳定性分析', link: '/reviews/long-term' },
            { text: '套餐与成本分析', link: '/reviews/package-analysis' }
          ]
        }
      ],
      '/comparison/': [
        {
          text: '横向对比专题',
          items: [
            { text: '对比专题总览', link: '/comparison/' },
            { text: '月付与年付区别', link: '/comparison/monthly-vs-yearly' },
            { text: '中转与专线梯子对比', link: '/comparison/transit-vs-dedicated' },
            { text: 'Clash Verge Rev vs V2RayN', link: '/comparison/clash-vs-v2rayn' },
            { text: 'Shadowrocket vs 圈X vs Stash', link: '/comparison/shadowrocket-vs-qx-stash' },
            { text: 'v2rayNG vs FlClash', link: '/comparison/v2rayng-vs-flclash' },
            { text: 'Mihomo vs sing-box', link: '/comparison/mihomo-vs-singbox' },
            { text: '平价入门 vs 高端专线', link: '/comparison/low-price-vs-premium' }
          ]
        }
      ],
      '/routes/': [
        {
          text: '线路与 IP 技术专题',
          items: [
            { text: '线路与 IP 总览', link: '/routes/' },
            { text: '中转线路指南', link: '/routes/transit' },
            { text: 'BGP 线路指南', link: '/routes/bgp' },
            { text: '直连线路解析', link: '/routes/direct' },
            { text: 'IEPL 专线详解', link: '/routes/iepl' },
            { text: 'IPLC 专线详解', link: '/routes/iplc' },
            { text: '中转与直连区别', link: '/routes/transit-vs-direct' },
            { text: 'BGP 与 IEPL 区别', link: '/routes/bgp-vs-iepl' },
            { text: 'IEPL 与 IPLC 区别', link: '/routes/iepl-vs-iplc' },
            { text: '原生/家宽/住宅 IP 区别', link: '/routes/ip-types' },
            { text: '机房 IP 与住宅 IP 对比', link: '/routes/native-vs-residential-ip' }
          ]
        }
      ],
      '/protocols/': [
        {
          text: '代理协议知识专题',
          items: [
            { text: '协议专题总览', link: '/protocols/' },
            { text: 'SS / Shadowsocks 详解', link: '/protocols/ss' },
            { text: 'SSR 协议现状说明', link: '/protocols/ssr' },
            { text: 'V2Ray / Xray 架构', link: '/protocols/v2ray' },
            { text: 'Trojan 协议指南', link: '/protocols/trojan' },
            { text: 'Hysteria2 协议指南', link: '/protocols/hysteria2' },
            { text: 'TUIC 协议指南', link: '/protocols/tuic' },
            { text: 'SS 与 SSR 区别', link: '/protocols/ss-vs-ssr' },
            { text: 'V2Ray 与 Trojan 区别', link: '/protocols/v2ray-vs-trojan' },
            { text: 'VLESS 与 VMess 区别', link: '/protocols/vless-vs-vmess' }
          ]
        }
      ],
      '/clients/': [
        {
          text: '按平台选择',
          items: [
            { text: '客户端中心总览', link: '/clients/' },
            { text: 'Windows 客户端', link: '/clients/windows/' },
            { text: 'macOS 客户端', link: '/clients/macos/' },
            { text: 'Android 客户端', link: '/clients/android/' },
            { text: 'iOS 客户端', link: '/clients/ios/' },
            { text: 'Linux 客户端', link: '/clients/linux/' }
          ]
        },
        {
          text: '主流客户端教程',
          items: [
            { text: 'Clash 生态与迁移指南', link: '/clients/clash' },
            { text: 'Clash Verge Rev 教程', link: '/clients/clash-verge-rev' },
            { text: 'V2RayN 订阅导入教程', link: '/clients/v2rayn' },
            { text: 'Shadowrocket 小火箭', link: '/clients/shadowrocket' },
            { text: 'Quantumult X 使用指南', link: '/clients/quantumult-x' },
            { text: 'Stash 使用教程', link: '/clients/stash' },
            { text: 'v2rayNG 使用教程', link: '/clients/v2rayng' },
            { text: 'FlClash 安卓教程', link: '/clients/android/flclash' },
            { text: 'sing-box 跨平台指南', link: '/clients/sing-box' },
            { text: 'Mihomo Linux 教程', link: '/clients/linux/mihomo' },
            { text: 'Ubuntu 梯子使用教程', link: '/clients/linux/ubuntu-guide' }
          ]
        }
      ],
      '/guides/': [
        {
          text: '选购与使用指南',
          items: [
            { text: '教程总览', link: '/guides/' },
            { text: '梯子选购指南', link: '/guides/how-to-choose' },
            { text: '梯子购买指南', link: '/guides/how-to-buy' },
            { text: '新手使用教程', link: '/guides/beginner-tutorial' },
            { text: '订阅导入通用指南', link: '/guides/subscription-import' },
            { text: '流量倍率详解', link: '/guides/traffic-multiplier' },
            { text: '多设备同时使用', link: '/guides/device-limit' },
            { text: '如何判断品牌可靠', link: '/guides/reliability-check' }
          ]
        }
      ],
      '/knowledge/': [
        {
          text: '网络知识与故障排查',
          items: [
            { text: '知识库总览', link: '/knowledge/' },
            { text: '梯子和 VPN 的区别', link: '/knowledge/ladder-vs-vpn' },
            { text: '如何判断节点 IP 类型', link: '/knowledge/ip-check' },
            { text: '梯子节点是什么意思', link: '/knowledge/node-meaning' },
            { text: '全节点 1 倍倍率含义', link: '/knowledge/full-1x-multiplier' },
            { text: '晚高峰为什么会卡', link: '/knowledge/peak-hour-lag' },
            { text: '节点连接失败排查', link: '/knowledge/connection-failed' },
            { text: '订阅失效解决方法', link: '/knowledge/subscription-expired' }
          ]
        }
      ],
      '/faq/': [
        {
          text: '常见问题与编辑部',
          items: [
            { text: '高频问题总览', link: '/faq/' },
            { text: '选购与套餐 FAQ', link: '/faq/buying-faq' },
            { text: '客户端与故障 FAQ', link: '/faq/technical-faq' },
            { text: '关于本站与编辑原则', link: '/faq/editorial-policy' }
          ]
        }
      ]
    }
  }
})
