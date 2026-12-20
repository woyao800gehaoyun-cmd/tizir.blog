import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DIST_DIR = path.join(ROOT, '.vitepress', 'dist')
const DOCS_DIR = path.join(ROOT, 'docs')
const SITE_URL = 'https://tizir.blog'

function walkHtml(dir, list = []) {
  if (!fs.existsSync(dir)) return list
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

function getRealLastmod(urlPath) {
  const rel = urlPath === '/' ? 'index.md' : urlPath.endsWith('/') ? `${urlPath.slice(1)}index.md` : `${urlPath.slice(1)}.md`
  const mdPath = path.join(DOCS_DIR, rel)
  if (fs.existsSync(mdPath)) {
    const raw = fs.readFileSync(mdPath, 'utf8')
    const match = raw.match(/dateUpdated:\s*["']?(\d{4}-\d{2}-\d{2})["']?/)
    if (match) return match[1]
    const stat = fs.statSync(mdPath)
    return stat.mtime.toISOString().slice(0, 10)
  }
  return new Date().toISOString().slice(0, 10)
}

function htmlToUrl(filePath) {
  const rel = path.relative(DIST_DIR, filePath).replace(/\\/g, '/')
  if (rel === '404.html') return null
  if (rel === 'index.html') return '/'
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`
  return `/${rel.replace(/\.html$/, '')}`
}

const htmlFiles = walkHtml(DIST_DIR)
const entries = []

for (const file of htmlFiles) {
  const urlPath = htmlToUrl(file)
  if (!urlPath) continue
  const html = fs.readFileSync(file, 'utf8')
  if (/name="robots"\s+content="[^"]*noindex/i.test(html)) continue
  entries.push({
    loc: `${SITE_URL}${urlPath}`,
    lastmod: getRealLastmod(urlPath)
  })
}

entries.sort((a, b) => a.loc.localeCompare(b.loc))

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...entries.map(
    (e) => `  <url>\n    <loc>${e.loc}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n  </url>`
  ),
  '</urlset>',
  ''
].join('\n')

fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), xml, 'utf8')
console.log(`[sitemap] Generated ${entries.length} URLs -> .vitepress/dist/sitemap.xml`)
