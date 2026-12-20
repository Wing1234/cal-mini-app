<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { listMemos, dateKey, formatTime } from '../../utils/memoStore.js'
import { getFestival } from '../../utils/holidays.js'
import {
  CATEGORIES,
  categoryByKey,
  categoryColor,
  categoryEmoji,
  normalizeCategory
} from '../../utils/categories.js'

const today = new Date()
const todayKey = dateKey(today.getTime())

// 助手形象：普通字符串常量绑定，避免被编译成独立静态资源 chunk
const assistantSrc = '/static/' + 'assistant.png'

const viewYear = ref(today.getFullYear())
const viewMonth = ref(today.getMonth()) // 0-based
const selectedKey = ref(todayKey)
const filterKey = ref('all')
const refreshKey = ref(0)

onShow(() => {
  refreshKey.value++
})

const WEEK_LABELS = ['日', '一', '二', '三', '四', '五', '六']

const pad = (n) => String(n).padStart(2, '0')

function switchFilter(key) {
  filterKey.value = key
}

// 备忘录按天分组（受分类筛选影响）：{ 'YYYY-MM-DD': [memo] }
const memoMap = computed(() => {
  void refreshKey.value // 触发 onShow 后重算
  const map = {}
  listMemos().forEach((m) => {
    const category = normalizeCategory(m.category)
    if (filterKey.value !== 'all' && category !== filterKey.value) return
    const k = dateKey(m.createdAt)
    if (!map[k]) map[k] = []
    map[k].push({ ...m, category })
  })
  return map
})

// 构造 6×7 的日历格子（含上下月补位）
const cells = computed(() => {
  const y = viewYear.value
  const m = viewMonth.value
  const firstDay = new Date(y, m, 1).getDay()
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  const daysInPrev = new Date(y, m, 0).getDate()
  const arr = []

  for (let i = 0; i < 42; i++) {
    const dayNum = i - firstDay + 1
    let day, inMonth, key, cy, cm
    if (dayNum < 1) {
      day = daysInPrev + dayNum
      inMonth = false
      cm = m === 0 ? 11 : m - 1
      cy = m === 0 ? y - 1 : y
      key = `${cy}-${pad(cm + 1)}-${pad(day)}`
    } else if (dayNum > daysInMonth) {
      day = dayNum - daysInMonth
      inMonth = false
      cm = m === 11 ? 0 : m + 1
      cy = m === 11 ? y + 1 : y
      key = `${cy}-${pad(cm + 1)}-${pad(day)}`
    } else {
      day = dayNum
      inMonth = true
      cy = y
      cm = m
      key = `${y}-${pad(m + 1)}-${pad(day)}`
    }
    const dayMemos = memoMap.value[key] || []
    const festival = getFestival(cy, cm + 1, day)
    arr.push({
      day,
      key,
      inMonth,
      isToday: key === todayKey,
      hasMemo: dayMemos.length > 0,
      festival: festival ? festival.name : '',
      festivalType: festival ? festival.type : '',
      dotColor: dayMemos.length ? categoryColor(dayMemos[0].category) : '#19be6b'
    })
  }
  return arr
})

const monthLabel = computed(() => `${viewYear.value}年 ${viewMonth.value + 1}月`)

function prevMonth() {
  if (viewMonth.value === 0) {
    viewMonth.value = 11
    viewYear.value--
  } else {
    viewMonth.value--
  }
}

function nextMonth() {
  if (viewMonth.value === 11) {
    viewMonth.value = 0
    viewYear.value++
  } else {
    viewMonth.value++
  }
}

function backToday() {
  viewYear.value = today.getFullYear()
  viewMonth.value = today.getMonth()
  selectedKey.value = todayKey
}

function selectCell(cell) {
  selectedKey.value = cell.key
}

const selectedMemos = computed(() => memoMap.value[selectedKey.value] || [])

const selectedLabel = computed(() => {
  if (!selectedKey.value) return ''
  const [y, m, d] = selectedKey.value.split('-')
  return `${Number(m)}月${Number(d)}日`
})

// 卡通助手打字机文案
const typedText = ref('')
let typeTimer = null

function buildAssistantScript() {
  if (selectedMemos.value.length) {
    const titles = selectedMemos.value.map((m) => m.title || '无标题')
    const dayWord = selectedKey.value === todayKey ? '今天' : selectedLabel.value
    return `${dayWord}有 ${selectedMemos.value.length} 条安排：${titles.join('、')}`
  }
  return '今天是否有安排？可以帮您记录，想不起来过来找我～'
}

function stopTyping() {
  if (typeTimer) {
    clearInterval(typeTimer)
    typeTimer = null
  }
}

function startTyping() {
  stopTyping()
  const full = buildAssistantScript()
  typedText.value = ''
  let i = 0
  typeTimer = setInterval(() => {
    i++
    typedText.value = full.slice(0, i)
    if (i >= full.length) stopTyping()
  }, 90)
}

watch(() => [selectedKey.value, refreshKey.value, filterKey.value], startTyping)
onMounted(startTyping)
onUnmounted(stopTyping)

function goMemo() {
  uni.switchTab({ url: '/pages/memo/memo' })
}
</script>

<template>
  <view class="page">
    <!-- 分类筛选 -->
    <scroll-view scroll-x class="filter-bar" :show-scrollbar="false">
      <view class="filter-inner">
        <view
          class="chip"
          :class="{ 'chip-active': filterKey === 'all' }"
          @tap="switchFilter('all')"
        >
          <text class="chip-text">全部</text>
        </view>
        <view
          v-for="c in CATEGORIES"
          :key="c.key"
          class="chip"
          :class="{ 'chip-active': filterKey === c.key }"
          :style="filterKey === c.key ? { borderColor: c.color, background: c.color + '1a' } : {}"
          @tap="switchFilter(c.key)"
        >
          <text class="chip-emoji">{{ c.emoji }}</text>
          <text class="chip-text">{{ c.name }}</text>
        </view>
      </view>
    </scroll-view>

    <!-- 日历卡片 -->
    <view class="cal-card">
      <!-- 月份导航 -->
      <view class="cal-nav">
        <view class="nav-btn" hover-class="nav-btn-hover" @tap="prevMonth">
          <text class="nav-btn-text">‹</text>
        </view>
        <view class="nav-title-box">
          <text class="nav-title">{{ monthLabel }}</text>
          <text class="nav-today" @tap="backToday">今天</text>
        </view>
        <view class="nav-btn" hover-class="nav-btn-hover" @tap="nextMonth">
          <text class="nav-btn-text">›</text>
        </view>
      </view>

      <!-- 星期表头 -->
      <view class="week-row">
        <text v-for="(w, i) in WEEK_LABELS" :key="i" class="week-cell" :class="{ 'week-end': i === 0 || i === 6 }">
          {{ w }}
        </text>
      </view>

      <!-- 日期格子 -->
      <view class="grid">
        <view
          v-for="cell in cells"
          :key="cell.key"
          class="cell"
          :class="{
            'cell-other': !cell.inMonth,
            'cell-today': cell.isToday,
            'cell-selected': cell.key === selectedKey
          }"
          hover-class="cell-hover"
          @tap="selectCell(cell)"
        >
          <view class="cell-inner">
            <text class="cell-day" :class="{ 'day-festival': cell.festival }">{{ cell.day }}</text>
            <text v-if="cell.festival" class="cell-festival" :class="{ 'festival-selected': cell.key === selectedKey }">{{ cell.festival }}</text>
            <view v-else-if="cell.hasMemo" class="dot" :style="{ background: cell.dotColor }"></view>
          </view>
        </view>
      </view>
    </view>

    <!-- 选中日期的备忘 -->
    <view class="section">
      <view class="section-head">
        <text class="section-title">{{ selectedLabel }}备忘</text>
        <text class="section-count">{{ selectedMemos.length }} 条</text>
      </view>

      <view v-if="selectedMemos.length" class="memo-list">
        <view v-for="item in selectedMemos" :key="item.id" class="memo-item" hover-class="memo-item-hover" @tap="goMemo">
          <view class="memo-dot" :style="{ background: categoryColor(item.category) }"></view>
          <view class="memo-body">
            <view class="memo-title-box">
              <text class="memo-emoji">{{ categoryEmoji(item.category) }}</text>
              <text class="memo-title">{{ item.title || '无标题' }}</text>
            </view>
            <view class="memo-foot">
              <text class="memo-tag" :style="{ color: categoryByKey(item.category).color }">
                {{ categoryByKey(item.category).name }}
              </text>
              <text class="memo-time">{{ formatTime(item.createdAt) }}</text>
            </view>
          </view>
        </view>
      </view>

      <view v-else class="empty">
        <text class="empty-text">这一天还没有备忘</text>
        <text class="empty-sub">去备忘录记录一条吧</text>
        <view class="empty-btn" hover-class="empty-btn-hover" @tap="goMemo">
          <text class="empty-btn-text">＋ 去记一条</text>
        </view>
      </view>
    </view>

    <!-- 卡通助手：打字机文案 -->
    <view class="assistant">
      <view class="assistant-avatar">
        <image class="assistant-img" :src="assistantSrc" mode="aspectFit" />
      </view>
      <view class="assistant-bubble">
        <text class="assistant-text">{{ typedText }}</text>
        <text class="assistant-caret"></text>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  padding-bottom: calc(48rpx + env(safe-area-inset-bottom));
}

/* 分类筛选条 */
.filter-bar {
  white-space: nowrap;
  margin-bottom: 20rpx;
}

.filter-inner {
  display: flex;
  gap: 16rpx;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 12rpx 24rpx;
  border-radius: 999rpx;
  background: #ffffff;
  border: 1rpx solid #eceef1;
}

.chip-active {
  border-style: solid;
}

.chip-emoji {
  font-size: 24rpx;
}

.chip-text {
  font-size: 26rpx;
  color: #4e5560;
}

.chip-active .chip-text {
  color: #1f2329;
  font-weight: 600;
}

.cal-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 28rpx 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(31, 35, 41, 0.06);
}

/* 月份导航 */
.cal-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8rpx 24rpx;
}

.nav-btn {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  background: #f2f3f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-btn-hover {
  opacity: 0.8;
}

.nav-btn-text {
  font-size: 36rpx;
  color: #1f2329;
  line-height: 1;
}

.nav-title-box {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.nav-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1f2329;
}

.nav-today {
  font-size: 24rpx;
  color: #3c78ff;
  padding: 6rpx 18rpx;
  border: none;
  border-bottom: 2rpx solid #3c78ff;
  border-radius: 20rpx;
}

/* 星期表头 */
.week-row {
  display: flex;
  margin-bottom: 12rpx;
}

.week-cell {
  flex: 1;
  text-align: center;
  font-size: 24rpx;
  color: #8a9099;
  padding: 12rpx 0;
}

.week-end {
  color: #c0c4cc;
}

/* 日期网格 */
.grid {
  display: flex;
  flex-wrap: wrap;
}

.cell {
  width: calc(100% / 7);
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cell-hover {
  opacity: 0.7;
}

.cell-inner {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.cell-day {
  font-size: 30rpx;
  color: #1f2329;
  line-height: 1;
}

.cell-other .cell-day {
  color: #c0c4cc;
}

.cell-today .cell-inner {
  border: 2rpx solid #3c78ff;
}

.cell-selected .cell-inner {
  background: #3c78ff;
}

.cell-selected .cell-day {
  color: #ffffff;
  font-weight: 600;
}

.cell-selected .dot {
  background: #ffffff !important;
}

.dot {
  width: 8rpx;
  height: 8rpx;
  border-radius: 50%;
  margin-top: 6rpx;
}

.day-festival {
  color: #f4516c;
}

.cell-festival {
  font-size: 16rpx;
  line-height: 1.1;
  margin-top: 4rpx;
  max-width: 96rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #f4516c;
}

.festival-selected {
  color: #ffffff;
}

/* 备忘分区 */
.section {
  margin-top: 32rpx;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
  padding: 0 4rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1f2329;
}

.section-count {
  font-size: 24rpx;
  color: #8a9099;
}

.memo-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.memo-item {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 24rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(31, 35, 41, 0.06);
}

.memo-item-hover {
  opacity: 0.9;
}

.memo-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.memo-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.memo-title-box {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
}

.memo-emoji {
  font-size: 26rpx;
  flex-shrink: 0;
}

.memo-title {
  font-size: 28rpx;
  color: #1f2329;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.memo-foot {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.memo-tag {
  font-size: 24rpx;
  font-weight: 600;
}

.memo-time {
  font-size: 24rpx;
  color: #9aa0aa;
}

.empty {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 48rpx 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #4e5560;
}

.empty-sub {
  font-size: 24rpx;
  color: #9aa0aa;
}

.empty-btn {
  margin-top: 16rpx;
  background: #3c78ff;
  border-radius: 999rpx;
  padding: 16rpx 40rpx;
  box-shadow: 0 6rpx 16rpx rgba(60, 120, 255, 0.28);
}

.empty-btn-hover {
  opacity: 0.85;
}

.empty-btn-text {
  color: #ffffff;
  font-size: 28rpx;
}

/* 卡通助手 */
.assistant {
  margin-top: 28rpx;
  display: flex;
  align-items: flex-end;
  gap: 20rpx;
}

.assistant-avatar {
  width: 120rpx;
  height: 120rpx;
  flex-shrink: 0;
  animation: avatar-float 2.4s ease-in-out infinite;
}

.assistant-img {
  width: 100%;
  height: 100%;
}

.assistant-bubble {
  flex: 1;
  background: #ffffff;
  border-radius: 20rpx;
  padding: 24rpx 28rpx;
  box-shadow: 0 4rpx 16rpx rgba(31, 35, 41, 0.06);
  position: relative;
  display: flex;
  align-items: center;
  min-height: 88rpx;
}

.assistant-bubble::before {
  content: '';
  position: absolute;
  left: -12rpx;
  bottom: 28rpx;
  border: 12rpx solid transparent;
  border-right-color: #ffffff;
}

.assistant-text {
  font-size: 27rpx;
  color: #4e5560;
  line-height: 1.6;
}

.assistant-caret {
  display: inline-block;
  width: 0;
  height: 30rpx;
  border-left: 3rpx solid #3c78ff;
  margin-left: 12rpx;
  flex-shrink: 0;
  animation: caret-blink 0.9s step-end infinite;
}

@keyframes avatar-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8rpx); }
}

@keyframes caret-blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}
</style>
