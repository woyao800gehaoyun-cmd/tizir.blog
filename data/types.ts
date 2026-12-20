export type BrandStatus = 'active' | 'pending' | 'archived' | 'delisted'
export type VerificationStatus = 'verified' | 'partial' | 'pending'

export interface BrandSource {
  label: string
  url?: string
  note?: string
  checkedAt?: string
}

export interface BrandProfile {
  id: string
  name: string
  slug: string
  status: BrandStatus
  featured: boolean
  ranking: number | null
  slotLabel?: string
  description: string
  highlights?: string[]
  officialUrl: string
  registerUrl: string
  promotionCode: string
  routeTypes: string[]
  protocols: string[]
  regions: string[]
  clients: string[]
  packages: string[]
  trafficRule?: string
  multiplierRule?: string
  refundPolicy: string | null
  deviceLimit: string | null
  suitableFor?: string[]
  pros?: string[]
  cons?: string[]
  faq?: Array<{ q: string; a: string }>
  lastVerified: string | null
  sources: BrandSource[]
  verificationStatus: VerificationStatus
}

export interface PackageRecord {
  id: string
  brandId: string
  name: string
  billingCycle: 'monthly' | 'quarterly' | 'semiannual' | 'annual' | 'onetime'
  priceCny: number | null
  trafficGb: number | null
  multiplier: string
  deviceLimit: string | null
  speedLimit: string | null
  routeTypes: string[]
  status: 'active' | 'pending' | 'archived'
  lastVerified: string | null
  source: string
}

export interface RankingEntry {
  brandId: string
  position: number
  badge: string
  editorialNote: string
}

export interface RankingList {
  id: string
  title: string
  slug: string
  updatedAt: string
  description: string
  entries: RankingEntry[]
}

export interface ClientSoftware {
  id: string
  name: string
  slug: string
  platforms: Array<'Windows' | 'macOS' | 'Android' | 'iOS' | 'Linux'>
  core: string
  protocols: string[]
  maintenanceStatus: 'active' | 'archived' | 'commercial'
  maintenanceNote: string
  pricing: string
  docUrl: string
  summary: string
}

export interface KeywordRecord {
  keyword: string
  category:
    | '核心关键词'
    | '线路关键词'
    | 'IP关键词'
    | '协议关键词'
    | 'Windows关键词'
    | 'Mac关键词'
    | 'Android关键词'
    | 'iOS关键词'
    | 'Linux关键词'
    | '长尾问题'
  searchIntent: 'commercial' | 'informational' | 'navigational' | 'transactional'
  targetUrl: string
  contentType: 'pillar' | 'ranking' | 'brand' | 'comparison' | 'route' | 'protocol' | 'client' | 'guide' | 'knowledge' | 'faq'
  relatedKeywords: string[]
  priority: 'P0' | 'P1' | 'P2'
  publishStatus: 'published' | 'planned' | 'pending'
  indexedStatus: 'not_submitted' | 'submitted' | 'indexed'
  lastUpdated: string
}
