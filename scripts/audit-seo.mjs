import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DIST_DIR = path.join(ROOT, '.vitepress', 'dist')

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'assets' || entry.name === 'pagefind') continue
      walkHtml(full, list)
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      list.push(full)
    }
  }
  return list
}

const errors = []
const warnings = []

if (!fs.existsSync(DIST_DIR)) {
  console.error('[audit-seo] .vitepress/dist 不存在，请先运行 npm run build')
  process.exit(1)
}

// 1. Check sitemap.xml, robots.txt, 404.html, pagefind
for (const required of ['sitemap.xml', 'robots.txt', '404.html', 'pagefind/pagefind.js']) {
  if (!fs.existsSync(path.join(DIST_DIR, required))) {
    errors.push(`缺失关键构建产物: ${required}`)
  }
}

const robots = fs.existsSync(path.join(DIST_DIR, 'robots.txt'))
  ? fs.readFileSync(path.join(DIST_DIR, 'robots.txt'), 'utf8')
  : ''
if (!robots.includes('Sitemap: https://tizir.blog/sitemap.xml')) {
  errors.push('robots.txt 缺少 Sitemap 声明')
}

const htmlFiles = walkHtml(DIST_DIR)
const titleMap = new Map()
const descMap = new Map()
let jsonLdCount = 0

for (const file of htmlFiles) {
  const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/')
  const html = fs.readFileSync(file, 'utf8')

  if (rel === '404.html') {
    if (!/noindex/i.test(html)) warnings.push('404.html 建议设置 noindex')
    continue
  }

  const titleMatch = html.match(/<title>(.*?)<\/title>/i)
  const title = titleMatch ? titleMatch[1].trim() : ''
  if (!title) errors.push(`${rel}: 缺少 <title>`)
  else if (titleMap.has(title)) errors.push(`重复 Title: "${title}" (${titleMap.get(title)} 与 ${rel})`)
  else titleMap.set(title, rel)

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)
  const desc = descMatch ? descMatch[1].trim() : ''
  if (!desc) errors.push(`${rel}: 缺少 meta description`)
  else if (descMap.has(desc)) errors.push(`重复 Description: (${descMap.get(desc)} 与 ${rel})`)
  else descMap.set(desc, rel)

  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)
  if (!canonicalMatch || !canonicalMatch[1].startsWith('https://tizir.blog/')) {
    errors.push(`${rel}: 缺少有效的 https://tizir.blog/ canonical`)
  }

  const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || []
  if (h1Matches.length !== 1) {
    errors.push(`${rel}: H1 数量异常（检测到 ${h1Matches.length} 个，应为 1 个）`)
  }

  const ldMatches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)]
  if (ldMatches.length === 0) {
    errors.push(`${rel}: 缺少 JSON-LD 结构化数据`)
  } else {
    for (const m of ldMatches) {
      try {
        JSON.parse(m[1])
        jsonLdCount++
      } catch (e) {
        errors.push(`${rel}: JSON-LD 解析失败 (${e.message})`)
      }
    }
  }

  const imgTags = html.match(/<img\b[^>]*>/gi) || []
  for (const tag of imgTags) {
    if (!/\balt="[^"]+"/i.test(tag)) {
      errors.push(`${rel}: 检测到缺少非空 alt 属性的图片标签: ${tag.slice(0, 80)}`)
    }
  }
}

console.log(`[audit-seo] 已审计 ${htmlFiles.length} 个 HTML 页面，校验 ${jsonLdCount} 份 JSON-LD`)
if (warnings.length) {
  console.log(`[audit-seo] 警告 (${warnings.length}):`)
  warnings.forEach((w) => console.log('  - ' + w))
}
if (errors.length) {
  console.error(`[audit-seo] 失败 (${errors.length}):`)
  errors.forEach((e) => console.error('  - ' + e))
  process.exit(1)
}
console.log('[audit-seo] PASS: 所有 SEO、Canonical、H1、JSON-LD、Sitemap 与 Robots 检查全部通过！')
