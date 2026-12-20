import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const SITEMAP_PATH = path.join(ROOT, '.vitepress', 'dist', 'sitemap.xml')
const ENV_PATH = path.join(ROOT, '.env')

function readLocalEnv() {
  const vars = {}
  if (!fs.existsSync(ENV_PATH)) return vars
  for (const line of fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf('=')
    if (idx > 0) {
      vars[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '')
    }
  }
  return vars
}

const localEnv = readLocalEnv()
const HOST = process.env.INDEXNOW_HOST || localEnv.INDEXNOW_HOST || 'tizir.blog'
const KEY = process.env.INDEXNOW_KEY || localEnv.INDEXNOW_KEY || ''
const KEY_LOCATION = process.env.INDEXNOW_KEY_LOCATION || localEnv.INDEXNOW_KEY_LOCATION || `https://${HOST}/${KEY}.txt`

if (!KEY) {
  console.error('[indexnow] 缺少 INDEXNOW_KEY。请在本地 .env 或 CI Secrets 中配置，切勿将真实密钥提交至公开仓库。')
  process.exit(1)
}

const customUrls = process.argv.slice(2).filter((u) => u.startsWith('http'))
let urlList = customUrls

if (urlList.length === 0) {
  if (!fs.existsSync(SITEMAP_PATH)) {
    console.error('[indexnow] 未找到 .vitepress/dist/sitemap.xml，请先运行 npm run build。')
    process.exit(1)
  }
  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8')
  urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
}

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList
}

console.log(`[indexnow] 准备提交 ${urlList.length} 个 URL 至 api.indexnow.org (host=${HOST})...`)

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload)
})

console.log(`[indexnow] HTTP 状态码: ${res.status} ${res.statusText}`)
console.log('[indexnow] 说明：IndexNow 提交成功仅代表已通知搜索引擎抓取，不代表页面已经收录或获得排名。')

if (!res.ok) {
  const body = await res.text()
  console.error('[indexnow] 响应内容:', body)
  process.exit(1)
}
