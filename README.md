# tizir.blog｜2026—2027 梯子推荐旗舰博客

**正式域名**：https://tizir.blog/  
**设计系统**：MONOLITH PRESS｜暖纸朱砂·现代刊物设计系统（V3.0）  
**技术栈**：VitePress + Vue 3 + TypeScript + Markdown + Pagefind

---

## 核心特性

1. **动态可扩展品牌数据库（`data/brands/`）**
   - 每家品牌使用独立 JSON 文件存储，通过 `import.meta.glob` 动态聚合，绝不写死品牌数量。
   - 套餐数据（`data/packages/packages.json`）与榜单排序（`data/rankings/rankings.json`）完全解耦。
   - 新增品牌只需在 `data/brands/` 新增 JSON 并在 `docs/brands/` 新增对应 Markdown 档案即可自动生效；支持 `active` / `pending` / `archived` / `delisted` 状态流转。
2. **全站关键词归属数据库（`data/keywords/keywords.json`）**
   - 覆盖核心词、线路词、IP 词、协议词、五大平台客户端词及长尾问题，每条关键词均映射至真实存在的页面。
3. **Bing SEO 与结构化数据**
   - 每页独立 Title、Description、唯一 H1、Canonical、Open Graph、BreadcrumbList、Organization、WebSite、Article，以及按需生成的 ItemList / FAQPage JSON-LD。
   - 自动生成 `sitemap.xml`（基于真实 `dateUpdated` / 文件修改时间，不伪造日期）与 `robots.txt`。
4. **Pagefind 中文全文检索**
   - 生产构建后自动生成中文全文索引，支持文章、品牌、客户端、线路与协议检索。

---

## 本地开发与构建命令

```bash
# 安装依赖
npm install

# 本地开发预览
npm run dev

# 生产构建（VitePress + Sitemap + Pagefind 中文索引）
npm run build

# 预览生产构建产物
npm run preview

# TypeScript 类型检查
npm run typecheck

# 自动化审计（数据 / 内链 / 内容 / SEO）
npm run audit:data
npm run audit:links
npm run audit:content
npm run audit
npm run audit:all
```

---

## Bing Webmaster Tools 与 IndexNow 接入说明

1. **验证站点**：登录 [Bing Webmaster Tools](https://www.bing.com/webmasters/)，添加站点 `https://tizir.blog/`，推荐使用 DNS TXT 记录或 Meta 标签验证。
2. **提交 Sitemap**：验证完成后提交 `https://tizir.blog/sitemap.xml`。
3. **配置 IndexNow**：
   - 生成一个随机 32 位十六进制密钥，将密钥文件部署至 `https://tizir.blog/<key>.txt`（不要把真实密钥提交到公开 Git 仓库）。
   - 在本地环境变量或 CI Secrets 中设置 `INDEXNOW_KEY`、`INDEXNOW_HOST=tizir.blog`、`INDEXNOW_KEY_LOCATION`。
   - 内容更新发布后运行：
     ```bash
     npm run indexnow
     ```
   - 说明：IndexNow 返回 HTTP 200/202 仅代表通知成功，不代表已收录或获得排名。

---

## Cloudflare Pages 部署配置

- **Git 分支**：`main`
- **Framework preset**：VitePress
- **Build command**：`npm run build`
- **Build output directory**：`.vitepress/dist`
- **Node.js version**：`22`
