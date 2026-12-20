import type {
  BrandProfile,
  ClientSoftware,
  KeywordRecord,
  PackageRecord,
  RankingList
} from './types'
import packagesRaw from './packages/packages.json'
import rankingsRaw from './rankings/rankings.json'
import clientsRaw from './clients/clients.json'
import keywordsRaw from './keywords/keywords.json'

// 动态加载 data/brands/ 下所有品牌 JSON，绝不写死品牌数量
const brandModules = import.meta.glob('./brands/*.json', {
  eager: true,
  import: 'default'
}) as Record<string, BrandProfile>

export const allBrands: BrandProfile[] = Object.values(brandModules).sort((a, b) => {
  const rankA = a.ranking ?? 9999
  const rankB = b.ranking ?? 9999
  if (rankA !== rankB) return rankA - rankB
  return a.id.localeCompare(b.id)
})

export const visibleBrands: BrandProfile[] = allBrands.filter(
  (b) => b.status === 'active' || b.status === 'pending'
)

export const archivedBrands: BrandProfile[] = allBrands.filter(
  (b) => b.status === 'archived' || b.status === 'delisted'
)

export function getBrandBySlug(slug: string): BrandProfile | undefined {
  return allBrands.find((b) => b.slug === slug || b.id === slug)
}

export const allPackages: PackageRecord[] = (packagesRaw.items ?? []) as PackageRecord[]

export function getPackagesByBrandId(brandId: string): PackageRecord[] {
  return allPackages.filter((p) => p.brandId === brandId && p.status !== 'archived')
}

export const allRankings: RankingList[] = (rankingsRaw.lists ?? []) as RankingList[]

export function getRankingById(id: string): RankingList | undefined {
  return allRankings.find((r) => r.id === id)
}

export const allClients: ClientSoftware[] = (clientsRaw.items ?? []) as ClientSoftware[]

export function getClientsByPlatform(
  platform: 'Windows' | 'macOS' | 'Android' | 'iOS' | 'Linux'
): ClientSoftware[] {
  return allClients.filter((c) => c.platforms.includes(platform))
}

export const allKeywords: KeywordRecord[] = (keywordsRaw.items ?? []) as KeywordRecord[]

export const siteMetadata = {
  domain: 'https://tizir.blog',
  brandName: 'tizir.blog',
  cnName: '2026—2027梯子推荐排行榜',
  designSystem: 'MONOLITH PRESS｜暖纸朱砂现代刊物系统（V3.0）',
  updatedAt: '2026-12-20'
}
