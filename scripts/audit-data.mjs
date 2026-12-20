import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DATA_DIR = path.join(ROOT, 'data')
const DOCS_DIR = path.join(ROOT, 'docs')

const errors = []

// 1. Validate brands
const brandsDir = path.join(DATA_DIR, 'brands')
const brandFiles = fs.readdirSync(brandsDir).filter((f) => f.endsWith('.json'))
const brandIds = new Set()

const requiredBrandFields = [
  'id',
  'name',
  'slug',
  'status',
  'featured',
  'ranking',
  'description',
  'officialUrl',
  'registerUrl',
  'promotionCode',
  'routeTypes',
  'protocols',
  'regions',
  'clients',
  'packages',
  'refundPolicy',
  'deviceLimit',
  'lastVerified',
  'sources',
  'verificationStatus'
]

for (const file of brandFiles) {
  const data = JSON.parse(fs.readFileSync(path.join(brandsDir, file), 'utf8'))
  for (const field of requiredBrandFields) {
    if (!(field in data)) {
      errors.push(`brands/${file}: 缺少必填字段 ${field}`)
    }
  }
  if (brandIds.has(data.id)) errors.push(`重复品牌 ID: ${data.id}`)
  brandIds.add(data.id)
  if (!fs.existsSync(path.join(DOCS_DIR, 'brands', `${data.slug}.md`))) {
    errors.push(`brands/${file}: 缺少对应的独立品牌页面 docs/brands/${data.slug}.md`)
  }
}

// 2. Validate packages
const packages = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'packages', 'packages.json'), 'utf8'))
if (!Array.isArray(packages.items)) errors.push('packages.json items 必须为数组')

// 3. Validate rankings
const rankings = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'rankings', 'rankings.json'), 'utf8'))
if (!Array.isArray(rankings.lists) || rankings.lists.length === 0) {
  errors.push('rankings.json lists 不能为空')
} else {
  for (const list of rankings.lists) {
    for (const entry of list.entries || []) {
      if (!brandIds.has(entry.brandId)) {
        errors.push(`rankings.json (${list.id}): 引用了不存在的品牌 ${entry.brandId}`)
      }
    }
  }
}

// 4. Validate clients
const clients = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'clients', 'clients.json'), 'utf8'))
if (!Array.isArray(clients.items) || clients.items.length === 0) {
  errors.push('clients.json items 不能为空')
}

// 5. Validate keywords
const keywords = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'keywords', 'keywords.json'), 'utf8'))
if (!Array.isArray(keywords.items) || keywords.items.length < 80) {
  errors.push(`keywords.json 关键词数量不足: ${keywords.items?.length ?? 0}`)
} else {
  for (const kw of keywords.items) {
    if (/liunx/i.test(kw.keyword)) errors.push(`keywords.json 存在拼写错误: ${kw.keyword}`)
    const rel = kw.targetUrl === '/' ? 'index.md' : kw.targetUrl.endsWith('/') ? `${kw.targetUrl.slice(1)}index.md` : `${kw.targetUrl.slice(1)}.md`
    if (!fs.existsSync(path.join(DOCS_DIR, rel))) {
      errors.push(`keywords.json ("${kw.keyword}"): targetUrl ${kw.targetUrl} 对应的文件 docs/${rel} 不存在`)
    }
  }
}

console.log(
  `[audit-data] 品牌档案: ${brandFiles.length} 家 | 套餐条目: ${packages.items.length} 条 | 榜单: ${rankings.lists.length} 份 | 客户端: ${clients.items.length} 款 | 关键词: ${keywords.items.length} 条`
)

if (errors.length) {
  console.error(`[audit-data] 失败 (${errors.length}):`)
  errors.forEach((e) => console.error('  - ' + e))
  process.exit(1)
}
console.log('[audit-data] PASS: 所有数据库结构、关联与页面映射校验通过！')
