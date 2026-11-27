<script setup lang="ts">
import { computed, markRaw, onMounted, ref, watch } from 'vue'
import {
  getJson,
  iconUrl,
  LINES,
  type Line,
  type InventoryResponse,
} from './api'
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
import InventoryVitepress from './inventory/InventoryVitepress.vue'
import InventoryLxgw from './inventory/InventoryLxgw.vue'
import InventoryApple from './inventory/InventoryApple.vue'

type InventoryStyle = 'vitepress' | 'lxgw' | 'apple'

interface RecentInventoryEntry {
  id: string
  line: Line
  savedAt: number
  total: number
  uniqueTotal: number
  response: InventoryResponse
}

const RECENT_KEY = 'wgd:recent:inventory:v1'
const STYLE_KEY = 'wgd:inventory:style'
const SOURCE_KEY = 'wgd:inventory:showsource'

const savedStyle = (typeof localStorage !== 'undefined' ? localStorage.getItem(STYLE_KEY) : null) as InventoryStyle | null
const style = ref<InventoryStyle>(savedStyle || 'lxgw')

const showSource = ref(
  typeof localStorage !== 'undefined'
    ? localStorage.getItem(SOURCE_KEY) === '1'
    : false,
)

watch(showSource, (val) => {
  try {
    localStorage.setItem(SOURCE_KEY, val ? '1' : '0')
  } catch {}
})

watch(style, (val) => {
  try {
    localStorage.setItem(STYLE_KEY, val)
  } catch {}
})

const styleComp = computed(() =>
  markRaw(
    style.value === 'lxgw'
      ? InventoryLxgw
      : style.value === 'apple'
        ? InventoryApple
        : InventoryVitepress,
  ),
)

const uuid = ref('')
const line = ref<Line>('direct')
const loading = ref(false)
const error = ref('')
const role = ref('')
const data = ref<InventoryResponse | null>(null)
const resultRef = ref<HTMLElement | null>(null)
const recent = ref<RecentInventoryEntry[]>([])
const fromCache = ref(false)
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const total = computed(() => data.value?.total ?? 0)
const uniqueTotal = computed(() => data.value?.uniqueTotal ?? 0)

const recentItems = computed(() =>
  recent.value.map((e) => ({
    id: e.id,
    title: e.id.slice(0, 8),
    meta: `条目 ${e.total}/${e.uniqueTotal}`,
    savedAt: e.savedAt,
  })),
)

onMounted(() => {
  recent.value = loadRecent<RecentInventoryEntry>(RECENT_KEY)
})

async function query() {
  const id = uuid.value.trim()
  error.value = ''
  data.value = null
  role.value = ''
  if (!UUID_RE.test(id)) {
    error.value = '请输入正确的角色原 ID（长UUID），暂不支持短 ID'
    return
  }
  loading.value = true
  try {
    const res = await getJson<InventoryResponse>(
      `${LINES[line.value].base}/queryCbgInv?id=${encodeURIComponent(id)}`,
    )
    if (!res.success) {
      throw new Error(res.message || '查询失败')
    }
    role.value = res.roleId || id
    data.value = res
    fromCache.value = false
    recent.value = pushRecent<RecentInventoryEntry>(RECENT_KEY, recent.value, {
      id: role.value,
      line: line.value,
      savedAt: Date.now(),
      total: res.total ?? 0,
      uniqueTotal: res.uniqueTotal ?? 0,
      response: res,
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
  uuid.value = entry.id
  role.value = entry.id
  line.value = entry.line
  data.value = entry.response
  error.value = ''
  fromCache.value = true
}

function refresh() {
  if (!role.value) return
  uuid.value = role.value
  fromCache.value = false
  query()
}

function onRemoveRecent(id: string) {
  recent.value = removeRecent<RecentInventoryEntry>(RECENT_KEY, recent.value, id)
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
        v-model="uuid"
        type="text"
        placeholder="输入角色原 ID（长UUID），例如 37ec67d8-…"
        @keyup.enter="query"
      />
      <LineSwitch v-model="line" />
      <button class="query-btn" :disabled="loading" @click="query">
        {{ loading ? '查询中…' : '查询' }}
      </button>
    </div>

    <RecentQueries
      v-if="recentItems.length"
      :items="recentItems"
      @pick="applyRecent"
      @remove="onRemoveRecent"
      @clear="onClearRecent"
    />

    <p v-if="error" class="query-error">{{ error }}</p>
    <p v-if="loading" class="result-sub">查询中，请稍候…</p>

    <section
      v-if="data"
      ref="resultRef"
      :class="['result-card', `inventory-style-${style}`]"
    >
      <div class="result-head">
        <div>
          <h2 class="result-title">藏宝阁衣柜</h2>
          <p class="result-sub">
            角色：{{ role }} · 线路：{{ LINES[line].label }}
            <span v-if="fromCache"> · 来自缓存</span>
          </p>
        </div>
        <div class="result-actions">
          <StyleSwitcher v-model="style" />
          <button
            type="button"
            class="source-toggle"
            :class="{ active: showSource }"
            :title="showSource ? '隐藏名称来源' : '显示名称来源'"
            @click="showSource = !showSource"
          >
            🏷️ 来源
          </button>
          <button v-if="fromCache" class="refresh-btn" @click="refresh">
            🔄 刷新
          </button>
        </div>
      </div>
      <div class="result-stats">
        <div class="stat"><b>{{ total }}</b><span>分组条目</span></div>
        <div class="stat"><b>{{ uniqueTotal }}</b><span>去重数量</span></div>
      </div>
      <component
        :is="styleComp"
        :categories="data.categories || []"
        :line="line"
        :show-source="showSource"
      />
    </section>

    <ExportActions
      v-if="data"
      :target="resultRef"
      :filename="`inventory-${role}`"
    />
  </div>
</template>
