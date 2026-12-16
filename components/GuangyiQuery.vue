<script setup lang="ts">
import { computed, markRaw, onMounted, ref, watch } from 'vue'
import { getJson, LINES, type Line, type LightResponse } from './api'
import {
  assetUrl,
  calcWingStats,
  getWingData,
  groupWingsByKind,
  processWingData,
  type WingData,
  type WingDataResult,
  type WingDisplayData,
  type WingKindGroup,
  type WingStyle,
} from '../lib/wing'
import {
  clearRecent,
  loadRecent,
  pushRecent,
  removeRecent,
} from '../lib/recent'
import LineSwitch from './LineSwitch.vue'
import ExportActions from './ExportActions.vue'
import StyleSwitcher from './StyleSwitcher.vue'
import RecentQueries from './RecentQueries.vue'
import GuangyiVitepress from './guangyi/GuangyiVitepress.vue'
import GuangyiLxgw from './guangyi/GuangyiLxgw.vue'
import GuangyiApple from './guangyi/GuangyiApple.vue'

interface RecentGuangyiEntry {
  id: string
  line: Line
  savedAt: number
  total: number
  collected: number
  wings: WingData[]
}

const RECENT_KEY = 'wgd:recent:guangyi:v1'
const LINE_KEY = 'wgd:guangyi:line'

const roleId = ref('')
const savedLine = typeof localStorage !== 'undefined' ? (localStorage.getItem(LINE_KEY) as Line | null) : null
const line = ref<Line>(savedLine === 'cf' ? 'cf' : 'direct')
watch(line, (v) => {
  try {
    localStorage.setItem(LINE_KEY, v)
  } catch {
    /* ignore */
  }
})
const loading = ref(false)
const error = ref('')
const role = ref('')
const apiWings = ref<WingData[]>([])
const resultRef = ref<HTMLElement | null>(null)
const recent = ref<RecentGuangyiEntry[]>([])
const fromCache = ref(false)
const elapsedMs = ref<number | null>(null)

function formatElapsed(ms: number) {
  return ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${Math.round(ms)} ms`
}

const sourceNote = computed(() =>
  fromCache.value
    ? '💾 当前数据来自本地缓存，未重新请求接口，内容可能有滞后。'
    : '🛰️ 当前数据来自接口实时响应，本次已重新请求，内容为最新结果。',
)

const wingData = ref<WingDataResult | null>(null)
const dataLoading = ref(true)
const dataDegraded = ref(false)

const STYLE_KEY = 'wgd:guangyi:style'
const savedStyle = localStorage.getItem(STYLE_KEY) as WingStyle | null
const style = ref<WingStyle>(
  savedStyle === 'pptr' ? 'lxgw' : savedStyle || 'lxgw',
)
watch(style, (v) => {
  try {
    localStorage.setItem(STYLE_KEY, v)
  } catch {
    /* ignore */
  }
})

const styleComp = computed(() =>
  markRaw(
    style.value === 'lxgw'
      ? GuangyiLxgw
      : style.value === 'apple'
        ? GuangyiApple
        : GuangyiVitepress,
  ),
)

onMounted(async () => {
  recent.value = loadRecent<RecentGuangyiEntry>(RECENT_KEY)
  try {
    wingData.value = await getWingData()
    dataDegraded.value = wingData.value.degraded
  } catch {
    dataDegraded.value = true
  } finally {
    dataLoading.value = false
  }
})

const useFullMap = computed(
  () => !!wingData.value && !dataDegraded.value,
)

const processedWings = computed<WingDisplayData[]>(() => {
  if (!wingData.value) return []
  if (useFullMap.value) {
    return processWingData(apiWings.value, wingData.value.fullMap)
  }
  return apiWings.value.map((w, i) => ({
    ...w,
    displayName: w.name,
    category: '未分类',
    subCategory: '',
    index: i,
    isFromAPI: true,
  }))
})

const kindGroups = computed<WingKindGroup[]>(() => {
  if (!wingData.value) return []
  return groupWingsByKind(processedWings.value, wingData.value.spiritMap)
})

const stats = computed(() => {
  if (wingData.value && useFullMap.value) return calcWingStats(processedWings.value)
  const total = processedWings.value.length
  const collected = processedWings.value.filter((w) => w.collected).length
  return { total, collected, deposited: 0, notRedeemed: 0 }
})

const hasResult = computed(() => apiWings.value.length > 0)

function summarizeWings(wings: WingData[]) {
  if (wingData.value && useFullMap.value) {
    const processed = processWingData(wings, wingData.value.fullMap)
    return {
      total: processed.length,
      collected: processed.filter((w) => w.collected).length,
    }
  }
  return {
    total: wings.length,
    collected: wings.filter((w) => w.collected).length,
  }
}

const recentItems = computed(() =>
  recent.value.map((e) => {
    const summary = summarizeWings(e.wings)
    return {
      id: e.id,
      title: e.id,
      meta: `已收集 ${summary.collected}/${summary.total}`,
      savedAt: e.savedAt,
    }
  }),
)

async function query() {
  const id = roleId.value.trim()
  error.value = ''
  apiWings.value = []
  role.value = ''
  elapsedMs.value = null
  if (!/^\d{6,12}$/.test(id)) {
    error.value = '请输入正确的角色短 ID（6~12 位数字）'
    return
  }
  loading.value = true
  try {
    const startedAt = performance.now()
    const res = await getJson<LightResponse>(
      `${LINES[line.value].base}/queryGuangyi?id=${encodeURIComponent(id)}`,
    )
    if (!res.success) {
      throw new Error(res.error?.message || res.result || '查询失败')
    }
    const inner = JSON.parse(res.data?.result || '{}')
    if (!Array.isArray(inner.wing_buffs)) {
      throw new Error('返回数据缺少 wing_buffs')
    }
    elapsedMs.value = performance.now() - startedAt
    role.value = res.roleId || id
    apiWings.value = inner.wing_buffs as WingData[]
    fromCache.value = false
    const summary = summarizeWings(apiWings.value)
    recent.value = pushRecent<RecentGuangyiEntry>(RECENT_KEY, recent.value, {
      id: role.value,
      line: line.value,
      savedAt: Date.now(),
      total: summary.total,
      collected: summary.collected,
      wings: apiWings.value,
    })
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e)
    error.value = message.toLowerCase().includes('abort')
      ? '请求超时，请稍后重试'
      : `查询失败：${message}`
  } finally {
    loading.value = false
  }
}

function applyRecent(id: string) {
  const entry = recent.value.find((e) => e.id === id)
  if (!entry) return
  roleId.value = entry.id
  role.value = entry.id
  line.value = entry.line
  apiWings.value = entry.wings
  error.value = ''
  fromCache.value = true
  elapsedMs.value = null
}

function refresh() {
  if (!role.value) return
  roleId.value = role.value
  fromCache.value = false
  query()
}

function onRemoveRecent(id: string) {
  recent.value = removeRecent<RecentGuangyiEntry>(RECENT_KEY, recent.value, id)
}

function onClearRecent() {
  clearRecent(RECENT_KEY)
  recent.value = []
}
</script>

<template>
  <div class="query-panel">
    <div class="query-form">
      <input
        v-model="roleId"
        type="text"
        placeholder="输入角色短 ID，例如 100000001"
        @keyup.enter="query"
      />
      <LineSwitch v-model="line" />
      <button class="query-btn" :disabled="loading" @click="query">
        <span v-if="loading" class="loading-spinner" aria-hidden="true"></span>{{ loading ? '查询中…' : '查询' }}
      </button>
    </div>

    <RecentQueries
      v-if="recentItems.length"
      :items="recentItems"
      @pick="applyRecent"
      @remove="onRemoveRecent"
      @clear="onClearRecent"
    />

    <p v-if="dataLoading" class="result-sub loading-hint" role="status" aria-live="polite"><span class="loading-spinner" aria-hidden="true"></span>正在加载光翼映射表…</p>
    <p v-else-if="dataDegraded" class="query-error">
      ⚠️ 光翼映射表加载失败，当前仅显示已收集项，分类/季节/先祖名暂不可用。
    </p>

    <p v-if="error" class="query-error">{{ error }}</p>
    <p v-if="loading" class="result-sub loading-hint" role="status" aria-live="polite"><span class="loading-spinner" aria-hidden="true"></span>查询中，请稍候…</p>

    <section
      v-if="hasResult"
      ref="resultRef"
      class="result-card"
      :class="`wing-style-${style}`"
    >
      <div class="result-head">
        <div>
          <h2 class="result-title">光翼情况</h2>
          <p class="result-sub">
            角色：{{ role }} · 线路：{{ LINES[line].label }}
            <span v-if="!fromCache && elapsedMs !== null" class="query-elapsed"> · ⏱ 查询用时 {{ formatElapsed(elapsedMs) }}</span>
          </p>
        </div>
        <div class="result-actions">
          <button v-if="fromCache" class="refresh-btn" @click="refresh">
            🔄 刷新
          </button>
          <StyleSwitcher v-model="style" />
        </div>
      </div>
      <p class="data-source-note" :class="fromCache ? 'is-cache' : 'is-live'">{{ sourceNote }}</p>

      <div class="result-stats">
        <div class="stat"><b>{{ stats.total }}</b><span>总数</span></div>
        <div class="stat"><b>{{ stats.collected }}</b><span>已收集</span></div>
        <div class="stat"><b>{{ stats.deposited }}</b><span>已存放</span></div>
        <div class="stat"><b>{{ stats.notRedeemed }}</b><span>未兑换</span></div>
      </div>

      <div v-if="kindGroups.length" class="wing-kind-summary">
        <div
          v-for="kg in kindGroups"
          :key="kg.kind"
          class="kind-summary-item"
          :class="`kind-${kg.kind}`"
        >
          <div class="kind-summary-title">
            <span class="kind-summary-emoji" aria-hidden="true">{{ kg.emoji }}</span>
            <span>{{ kg.label }}</span>
          </div>
          <div class="kind-summary-stats">
            <template v-if="!dataDegraded && kg.kind === 'map'">
              已收集 <b>{{ kg.stats.collected }}/{{ kg.stats.total }}</b> · 未收集
              <b>{{ kg.stats.uncollected }}</b> · 进度
              <b>{{ kg.stats.progress.toFixed(1) }}%</b>
            </template>
            <template v-else-if="!dataDegraded && kg.kind === 'permanent'">
              已收集 <b>{{ kg.stats.collected }}/{{ kg.stats.total }}</b> · 已存放
              <b>{{ kg.stats.deposited }}</b> · 未兑换
              <b>{{ kg.stats.notRedeemed }}</b> · 进度
              <b>{{ kg.stats.progress.toFixed(1) }}%</b>
            </template>
            <template v-else>
              已收集 <b>{{ kg.stats.collected }}/{{ kg.stats.total }}</b> · 进度
              <b>{{ kg.stats.progress.toFixed(1) }}%</b>
            </template>
          </div>
        </div>
      </div>

      <div class="wing-kind-groups" :class="{ 'is-degraded': dataDegraded }">
        <section
          v-for="kg in kindGroups"
          :key="kg.kind"
          class="wing-kind-section"
          :class="`wing-kind-${kg.kind}`"
        >
          <div class="wing-kind-head">
            <div class="wing-kind-heading">
              <span class="wing-kind-emoji" aria-hidden="true">{{ kg.emoji }}</span>
              <h3 class="wing-kind-title">{{ kg.label }}</h3>
            </div>
            <div class="wing-kind-stats">
              <span><b>{{ kg.stats.total }}</b> 总数</span>
              <span><b>{{ kg.stats.collected }}</b> 已收集</span>
              <template v-if="!dataDegraded && kg.kind === 'map'">
                <span><b>{{ kg.stats.uncollected }}</b> 未收集</span>
                <span><b>{{ kg.stats.progress.toFixed(1) }}%</b> 进度</span>
              </template>
              <template v-else-if="!dataDegraded && kg.kind === 'permanent'">
                <span><b>{{ kg.stats.deposited }}</b> 已存放</span>
                <span><b>{{ kg.stats.notRedeemed }}</b> 未兑换</span>
                <span><b>{{ kg.stats.progress.toFixed(1) }}%</b> 进度</span>
              </template>
              <template v-else-if="!dataDegraded && kg.kind === 'unknown'">
                <span><b>{{ kg.stats.uncollected }}</b> 未收集</span>
                <span><b>{{ kg.stats.progress.toFixed(1) }}%</b> 进度</span>
              </template>
            </div>
          </div>
          <component :is="styleComp" :groups="kg.categories" :asset-url="assetUrl" />
        </section>
      </div>
    </section>

    <ExportActions
      v-if="hasResult"
      :target="resultRef"
      :filename="`guangyi-${role}`"
    />
  </div>
</template>
