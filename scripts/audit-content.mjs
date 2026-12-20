import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DOCS_DIR = path.join(ROOT, 'docs')

function walkMd(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkMd(full, list)
    else if (entry.isFile() && entry.name.endsWith('.md')) list.push(full)
  }
  return list
}

function stripNonProse(md) {
  let text = md
  // Remove frontmatter
  text = text.replace(/^---[\s\S]*?---\s*/m, '')
  // Remove fenced code blocks
  text = text.replace(/```[\s\S]*?```/g, '')
  // Remove HTML / Vue component tags
  text = text.replace(/<[^>]+>/g, '')
  // Remove markdown tables
  text = text.replace(/^\|.*\|$/gm, '')
  // Remove markdown links keep label FIRST so URL regex doesn't eat trailing Chinese prose
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  // Remove bare URLs only (ASCII non-whitespace URL chars)
  text = text.replace(/https?:\/\/[A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=%]+/g, '')
  return text
}

function countChineseChars(text) {
  const matches = text.match(/[\u4e00-\u9fff]/g)
  return matches ? matches.length : 0
}

const files = walkMd(DOCS_DIR)
const errors = []
const warnings = []
const paragraphSeen = new Map()
let totalChinese = 0
let articleCount = 0

for (const file of files) {
  const rel = path.relative(DOCS_DIR, file).replace(/\\/g, '/')
  const raw = fs.readFileSync(file, 'utf8')

  if (/liunx/i.test(raw)) {
    errors.push(`${rel}: 检测到拼写错误 "liunx"，必须修正为 "Linux"`)
  }

  if (rel === 'index.md') continue
  articleCount++

  const prose = stripNonProse(raw)
  const cnCount = countChineseChars(prose)
  totalChinese += cnCount

  if (cnCount < 800) {
    warnings.push(`${rel}: 有效中文字符偏少 (${cnCount} 字)`)
  }

  const paragraphs = prose
    .split(/\n{2,}/)
    .map((p) => p.replace(/[#>*`\s]/g, '').trim())
    .filter((p) => p.length >= 90)

  for (const p of paragraphs) {
    if (paragraphSeen.has(p)) {
      const prev = paragraphSeen.get(p)
      if (prev !== rel) {
        errors.push(`检测到跨文章重复段落 (${prev} 与 ${rel}): "${p.slice(0, 42)}..."`)
      }
    } else {
      paragraphSeen.set(p, rel)
    }
  }
}

console.log(`[audit-content] 统计独立文档: ${articleCount} 篇，累计有效中文字符: ${totalChinese.toLocaleString()} 字，平均: ${Math.round(totalChinese / Math.max(1, articleCount))} 字/篇`)
if (warnings.length) {
  console.log(`[audit-content] 提示 (${warnings.length}):`)
  warnings.slice(0, 15).forEach((w) => console.log('  - ' + w))
}
if (errors.length) {
  console.error(`[audit-content] 失败 (${errors.length}):`)
  errors.slice(0, 20).forEach((e) => console.error('  - ' + e))
  process.exit(1)
}
console.log('[audit-content] PASS: 无拼写错误、无跨文章重复段落！')
