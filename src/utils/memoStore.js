/**
 * 备忘录本地存储层
 * 数据结构：{ id, title, content, category, done, completedAt, createdAt, updatedAt }
 * 使用 uni.storage 持久化，关闭重开不丢失。
 */

import { normalizeCategory } from './categories.js'

const STORAGE_KEY = 'memo_list'

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

/** 读取全部备忘录，按更新时间倒序；旧数据兜底默认分类与完成态 */
export function listMemos() {
  try {
    const raw = uni.getStorageSync(STORAGE_KEY)
    const arr = Array.isArray(raw) ? raw : []
    return arr
      .map((item) => ({
        ...item,
        category: normalizeCategory(item.category),
        done: !!item.done
      }))
      .sort((a, b) => b.updatedAt - a.updatedAt)
  } catch (e) {
    console.error('读取备忘录失败', e)
    return []
  }
}

function persist(list) {
  try {
    uni.setStorageSync(STORAGE_KEY, list)
  } catch (e) {
    console.error('写入备忘录失败', e)
  }
}

/** 新增一条，返回新记录 */
export function addMemo({ title, content, category }) {
  const list = listMemos()
  const now = Date.now()
  const memo = {
    id: genId(),
    title: title.trim(),
    content: content.trim(),
    category: normalizeCategory(category),
    done: false,
    completedAt: null,
    createdAt: now,
    updatedAt: now
  }
  list.unshift(memo)
  persist(list)
  return memo
}

/** 更新一条，返回是否成功；编辑不改变完成态 */
export function updateMemo(id, { title, content, category }) {
  const list = listMemos()
  const index = list.findIndex((item) => item.id === id)
  if (index === -1) return false
  list[index] = {
    ...list[index],
    title: title.trim(),
    content: content.trim(),
    category: normalizeCategory(category),
    updatedAt: Date.now()
  }
  persist(list)
  return true
}

/** 翻转完成态；完成时记录 completedAt，取消时清除 */
export function toggleMemoDone(id) {
  const list = listMemos()
  const index = list.findIndex((item) => item.id === id)
  if (index === -1) return false
  const done = !list[index].done
  list[index] = {
    ...list[index],
    done,
    completedAt: done ? Date.now() : null,
    updatedAt: Date.now()
  }
  persist(list)
  return true
}

/** 删除一条 */
export function removeMemo(id) {
  const list = listMemos().filter((item) => item.id !== id)
  persist(list)
}

/** 时间戳 -> 'YYYY-MM-DD HH:mm' */
export function formatTime(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** 时间戳 -> 'YYYY-MM-DD'（本地时区），用于日历按天分组 */
export function dateKey(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
