<script setup lang="ts">
import { ref, computed } from 'vue'
import { allRankings, getBrandBySlug } from '@data/index'

const props = withDefaults(
  defineProps<{
    initialListId?: string
  }>(),
  {
    initialListId: 'ranking-2026-2027'
  }
)

const activeListId = ref(props.initialListId)
const sortDirection = ref<'asc' | 'desc'>('asc')

const currentList = computed(
  () => allRankings.find((r) => r.id === activeListId.value) || allRankings[0]
)

const rows = computed(() => {
  if (!currentList.value) return []
  const mapped = currentList.value.entries
    .map((entry) => ({
      ...entry,
      brand: getBrandBySlug(entry.brandId)
    }))
    .filter((item) => Boolean(item.brand))
  return sortDirection.value === 'asc'
    ? mapped.sort((a, b) => a.position - b.position)
    : mapped.sort((a, b) => b.position - a.position)
})
</script>

<template>
  <div class="ranking-board">
    <div class="board-controls">
      <div class="tab-row" role="tablist" aria-label="排行榜分类切换">
        <button
          v-for="list in allRankings"
          :key="list.id"
          type="button"
          role="tab"
          class="tab-btn"
          :aria-selected="activeListId === list.id"
          :class="{ active: activeListId === list.id }"
          @click="activeListId = list.id"
        >
          {{ list.title.replace('梯子推荐', '').replace('榜', '') }}
        </button>
      </div>

      <button
        type="button"
        class="sort-btn"
        @click="sortDirection = sortDirection === 'asc' ? 'desc' : 'asc'"
      >
        排序：{{ sortDirection === 'asc' ? '按顺位正序 ↑' : '按顺位倒序 ↓' }}
      </button>
    </div>

    <div v-if="currentList" class="board-summary">
      <div>
        <strong>{{ currentList.title }}</strong>
        <p>{{ currentList.description }}</p>
      </div>
      <a :href="currentList.slug" class="board-link">查看专题榜单详解 →</a>
    </div>

    <div class="board-list">
      <article v-for="row in rows" :key="row.brandId" class="rank-row pearl-card">
        <div class="rank-pos">
          <span class="pos-num">{{ String(row.position).padStart(2, '0') }}</span>
          <span class="pos-badge">{{ row.badge }}</span>
        </div>

        <div class="rank-main">
          <div class="rank-title-line">
            <h3>
              <a :href="`/brands/${row.brand!.slug}`">{{ row.brand!.name }}</a>
            </h3>
            <span
              class="pearl-pill"
              :class="row.brand!.status === 'active' ? 'pearl-pill-active' : 'pearl-pill-pending'"
            >
              {{ row.brand!.status === 'active' ? '已核实' : '待补充档案' }}
            </span>
          </div>
          <p class="rank-note">{{ row.editorialNote }} · {{ row.brand!.description }}</p>
          <div class="rank-tags">
            <span v-if="row.brand!.promotionCode" class="pearl-pill pearl-pill-active">优惠码：{{ row.brand!.promotionCode }}</span>
            <span class="pearl-pill">线路：{{ row.brand!.routeTypes.length ? row.brand!.routeTypes.join('/') : '待核实' }}</span>
            <span class="pearl-pill">协议：{{ row.brand!.protocols.length ? row.brand!.protocols.join('/') : '待核实' }}</span>
          </div>
        </div>

        <div class="rank-cta">
          <a
            v-if="row.brand!.status === 'active' && row.brand!.registerUrl"
            :href="row.brand!.registerUrl"
            target="_blank"
            rel="noopener noreferrer nofollow"
            class="pearl-btn pearl-btn-primary"
          >
            前往官网 ↗
          </a>
          <a :href="`/brands/${row.brand!.slug}`" class="pearl-btn pearl-btn-soft">详细测评</a>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.board-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.tab-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tab-btn {
  padding: 8px 15px;
  border-radius: 999px;
  border: 1px solid var(--border-soft);
  background: #ffffff;
  color: var(--text-main);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
}

.tab-btn.active {
  background: linear-gradient(135deg, var(--accent-blue), var(--accent-purple));
  color: #ffffff;
  border-color: transparent;
}

.sort-btn {
  padding: 8px 14px;
  border-radius: 12px;
  border: 1px solid var(--border-soft);
  background: #ffffff;
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.board-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px;
  border-radius: 14px;
  background: #f3f5fb;
  border: 1px solid var(--border-soft);
  margin-bottom: 16px;
}

.board-summary p {
  margin: 4px 0 0;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.board-link {
  color: #5a84e8;
  font-size: 13.5px;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
}

.board-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.rank-row {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr) 150px;
  gap: 18px;
  align-items: center;
  padding: 20px;
}

.rank-pos {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.pos-num {
  font-size: 2rem;
  font-weight: 800;
  line-height: 1;
  background: linear-gradient(135deg, var(--accent-blue), var(--accent-purple));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.pos-badge {
  font-size: 12px;
  font-weight: 700;
  color: #5b45a8;
  background: var(--accent-lavender);
  padding: 3px 9px;
  border-radius: 999px;
}

.rank-title-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.rank-title-line h3 {
  margin: 0 !important;
  font-size: 1.08rem;
}

.rank-title-line a {
  color: var(--text-main);
  text-decoration: none;
}

.rank-note {
  margin: 0 0 10px !important;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.rank-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.rank-cta {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rank-cta .pearl-btn {
  padding: 8px 12px;
  font-size: 13px;
}

@media (max-width: 820px) {
  .rank-row {
    grid-template-columns: 1fr;
  }
  .rank-cta {
    flex-direction: row;
  }
  .rank-cta .pearl-btn {
    flex: 1;
  }
}
</style>
