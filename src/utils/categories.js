/**
 * 备忘录 / 日历 场景分类配置（P0 内置预设）
 * key: 分类唯一标识；name: 展示名；color: 主题色；emoji: 图标
 * 旧数据没有 category 字段时，回退到 DEFAULT_CATEGORY。
 */

export const DEFAULT_CATEGORY = 'life'

export const CATEGORIES = [
  { key: 'work', name: '工作', color: '#3c78ff', emoji: '💼' },
  { key: 'life', name: '生活', color: '#19be6b', emoji: '🏠' },
  { key: 'study', name: '学习', color: '#8b5cf6', emoji: '📚' },
  { key: 'shop', name: '购物', color: '#ff9900', emoji: '🛒' },
  { key: 'health', name: '健康', color: '#f4516c', emoji: '💪' }
]

const categoryMap = CATEGORIES.reduce((acc, item) => {
  acc[item.key] = item
  return acc
}, {})

/** 按 key 取分类，取不到回退默认分类 */
export function categoryByKey(key) {
  return categoryMap[key] || categoryMap[DEFAULT_CATEGORY]
}

/** 取分类颜色，取不到回退默认分类颜色 */
export function categoryColor(key) {
  return categoryByKey(key).color
}

/** 取分类图标 */
export function categoryEmoji(key) {
  return categoryByKey(key).emoji
}

/** 归一化分类值：非法/缺失时回退默认分类 */
export function normalizeCategory(key) {
  return categoryMap[key] ? key : DEFAULT_CATEGORY
}
