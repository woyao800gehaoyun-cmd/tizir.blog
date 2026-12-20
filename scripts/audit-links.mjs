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

function targetExists(href) {
  const clean = href.split('#')[0].split('?')[0]
  if (!clean || clean === '/') return fs.existsSync(path.join(DIST_DIR, 'index.html'))
  const stripped = clean.replace(/^\/+/, '').replace(/\/+$/, '')
  const candidates = [
    path.join(DIST_DIR, `${stripped}.html`),
    path.join(DIST_DIR, stripped, 'index.html'),
    path.join(DIST_DIR, stripped)
  ]
  return candidates.some((c) => fs.existsSync(c))
}

if (!fs.existsSync(DIST_DIR)) {
  console.error('[audit-links] .vitepress/dist 不存在，请先运行 npm run build')
  process.exit(1)
}

const htmlFiles = walkHtml(DIST_DIR)
const broken = []
let checkedLinks = 0

for (const file of htmlFiles) {
  const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/')
  const html = fs.readFileSync(file, 'utf8')
  const matches = [...html.matchAll(/href="(\/[^"]*)"/g)]
  for (const m of matches) {
    const href = m[1]
    if (href.startsWith('//') || href.startsWith('/assets/') || href.startsWith('/pagefind/') || href === '/favicon.svg') continue
    checkedLinks++
    if (!targetExists(href)) {
      broken.push(`${rel} -> ${href}`)
    }
  }
}

console.log(`[audit-links] 已校验 ${checkedLinks} 条站内链接，扫描 ${htmlFiles.length} 个页面`)
if (broken.length > 0) {
  const unique = [...new Set(broken)]
  console.error(`[audit-links] 发现 ${unique.length} 条无效内链:`)
  unique.slice(0, 30).forEach((b) => console.error('  - ' + b))
  process.exit(1)
}
console.log('[audit-links] PASS: 全站所有内部链接 100% 有效！')
