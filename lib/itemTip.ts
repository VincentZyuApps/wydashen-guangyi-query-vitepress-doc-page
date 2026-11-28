// 衣柜物品详情气泡：单击 / 长按 / 悬停 三种触发，状态可开关并持久化。
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { NAME_SOURCE_LABELS, type InventoryItem } from '../components/api'

export interface TipTrigger {
  click: boolean
  longpress: boolean
  hover: boolean
}

export interface TipLine {
  k: string
  v: string
  empty?: boolean
}

export type TipBind = (item: InventoryItem) => Record<string, (e: Event) => void>

const TRIGGER_KEY = 'wgd:inventory:triggers'
const LONGPRESS_MS = 500
const HOVER_DELAY_MS = 120
const TIP_WIDTH = 280
const TIP_HEIGHT = 190

function loadTriggers(): TipTrigger {
  const def: TipTrigger = { click: true, longpress: true, hover: true }
  try {
    const raw = localStorage.getItem(TRIGGER_KEY)
    if (!raw) return def
    const o = JSON.parse(raw)
    return {
      click: o.click !== false,
      longpress: o.longpress !== false,
      hover: o.hover !== false,
    }
  } catch {
    return def
  }
}

function saveTriggers(t: TipTrigger): void {
  try {
    localStorage.setItem(TRIGGER_KEY, JSON.stringify(t))
  } catch {
    /* ignore */
  }
}

/** 由字符串稳定映射出一个色相（同一物品永远同色）。 */
export function hashHue(value: string): number {
  let h = 2166136261
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h) % 360
}

/** 字段缺失时的占位（长横杠） */
const DASH = '—'

export function buildTipLines(item: InventoryItem): TipLine[] {
  const lines: TipLine[] = []

  // 保留：当前不可达（nameCbg 有值时 name 已等于它），留作将来调整取名优先级时使用
  if (item.nameCbg && item.nameCbg !== item.name) {
    lines.push({ k: 'CBG名', v: item.nameCbg })
  }

  // 固定 4 行：有值显示真值（允许与标题重复），缺失显示灰色占位
  lines.push({ k: '手工库名', v: item.nameSh || DASH, empty: !item.nameSh })
  lines.push({ k: '原始ID', v: item.id || DASH, empty: !item.id })
  lines.push({ k: '季节', v: item.season || DASH, empty: !item.season })
  lines.push({ k: '分类', v: item.category || DASH, empty: !item.category })

  return lines
}

export function useItemTip() {
  const triggers = ref<TipTrigger>(
    typeof window !== 'undefined' ? loadTriggers() : { click: true, longpress: true, hover: true },
  )
  const visible = ref(false)
  const item = ref<InventoryItem | null>(null)
  const pos = ref({ top: 0, left: 0 })
  const pinned = ref(false)

  let hoverTimer: ReturnType<typeof setTimeout> | undefined
  let lpTimer: ReturnType<typeof setTimeout> | undefined
  let suppressClick = false
  let lpFired = false

  watch(triggers, (t) => saveTriggers(t), { deep: true })

  const lines = computed<TipLine[]>(() => (item.value ? buildTipLines(item.value) : []))
  const sourceLabel = computed(() => {
    const s = item.value?.nameSource
    return s ? NAME_SOURCE_LABELS[s] || s : ''
  })
  // Apple 风格的光团颜色：按物品 id 稳定 hash，同一物品永远同色
  const accent = computed(() => {
    const key = item.value?.id
    if (!key) return 'hsla(220, 75%, 62%, 0.5)'
    return `hsla(${hashHue(key)}, 75%, 62%, 0.45)`
  })

  function place(el: Element): void {
    const r = el.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    let left = r.left + r.width / 2 - TIP_WIDTH / 2
    left = Math.max(8, Math.min(left, vw - TIP_WIDTH - 8))
    let top = r.bottom + 8
    if (top + TIP_HEIGHT > vh) top = Math.max(8, r.top - 8 - TIP_HEIGHT)
    pos.value = { top, left }
  }

  function show(target: InventoryItem, el: Element): void {
    item.value = target
    place(el)
    visible.value = true
  }

  function hide(): void {
    visible.value = false
    pinned.value = false
    item.value = null
  }

  function handlers(it: InventoryItem) {
    // 注意：v-on="对象" 语法要求 key 为「小写事件名」，Vue 会自动加 on 前缀。
    // 若写成 onPointerenter，会被二次处理成 on:onPointerenter 而永不触发。
    return {
      pointerenter: (e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || !triggers.value.hover) return
        clearTimeout(hoverTimer)
        const el = e.currentTarget as Element
        hoverTimer = setTimeout(() => show(it, el), HOVER_DELAY_MS)
      },
      pointerleave: (e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || !triggers.value.hover) return
        clearTimeout(hoverTimer)
        if (!pinned.value) hide()
      },
      pointerdown: (e: PointerEvent) => {
        lpFired = false
        if (!triggers.value.longpress) return
        clearTimeout(lpTimer)
        const el = e.currentTarget as Element
        lpTimer = setTimeout(() => {
          lpFired = true
          suppressClick = true
          pinned.value = true
          show(it, el)
          setTimeout(() => (suppressClick = false), 700)
        }, LONGPRESS_MS)
      },
      pointerup: () => clearTimeout(lpTimer),
      pointermove: (e: PointerEvent) => {
        // 手指/鼠标在长按计时内明显移动，取消长按
        if (e.buttons && !lpFired) clearTimeout(lpTimer)
      },
      pointercancel: () => clearTimeout(lpTimer),
      click: (e: MouseEvent) => {
        if (suppressClick) {
          suppressClick = false
          return
        }
        if (!triggers.value.click) return
        if (pinned.value && item.value?.id === it.id) {
          hide()
          return
        }
        pinned.value = true
        show(it, e.currentTarget as Element)
      },
      contextmenu: (e: MouseEvent) => {
        if (lpFired) e.preventDefault()
      },
    }
  }

  function onDocPointer(e: Event): void {
    const t = e.target as HTMLElement | null
    if (!t) return
    if (t.closest('[data-item-tip]') || t.closest('[data-tip-card]')) return
    if (pinned.value) hide()
  }
  function onKey(e: KeyboardEvent): void {
    if (e.key === 'Escape') hide()
  }
  function onScroll(): void {
    if (visible.value) hide()
  }

  if (typeof window !== 'undefined') {
    document.addEventListener('pointerdown', onDocPointer, true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, true)
  }

  onBeforeUnmount(() => {
    if (typeof window === 'undefined') return
    document.removeEventListener('pointerdown', onDocPointer, true)
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('scroll', onScroll, true)
    clearTimeout(hoverTimer)
    clearTimeout(lpTimer)
  })

  return { triggers, visible, item, pos, lines, sourceLabel, accent, handlers, hide }
}
