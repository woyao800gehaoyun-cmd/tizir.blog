import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DIST_DIR = path.join(ROOT, '.vitepress', 'dist')
const ENV_PATH = path.join(ROOT, '.env')

function loadEnvKey() {
  if (process.env.INDEXNOW_KEY) return process.env.INDEXNOW_KEY.trim()
  if (fs.existsSync(ENV_PATH)) {
    const raw = fs.readFileSync(ENV_PATH, 'utf8')
    const match = raw.match(/^INDEXNOW_KEY=(.+)$/m)
    if (match) return match[1].trim().replace(/^["']|["']$/g, '')
  }
  return ''
}

const key = loadEnvKey()
if (!key) {
  console.log('[indexnow] 未检测到 INDEXNOW_KEY，跳过生成验证文件（可在 .env 或 Cloudflare/GitHub Secrets 中配置）。')
  process.exit(0)
}

if (!fs.existsSync(DIST_DIR)) {
  console.error('[indexnow] .vitepress/dist 不存在，请先运行 vitepress build。')
  process.exit(1)
}

const outPath = path.join(DIST_DIR, `${key}.txt`)
fs.writeFileSync(outPath, `${key}\n`, 'utf8')
console.log(`[indexnow] 已生成验证文件 -> .vitepress/dist/${key}.txt`)
