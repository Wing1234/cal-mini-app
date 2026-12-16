<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  listMemos,
  addMemo,
  updateMemo,
  removeMemo,
  toggleMemoDone,
  formatTime
} from '../../utils/memoStore.js'
import {
  CATEGORIES,
  categoryByKey,
  categoryEmoji,
  normalizeCategory
} from '../../utils/categories.js'

const notes = ref(listMemos())

// 页面每次显示时重新读取本地数据（从其它页返回时保持最新）
onShow(() => {
  notes.value = listMemos()
})

// 列表筛选：'all' 表示全部
const filterKey = ref('all')
// 完成态筛选：all 全部 / active 进行中 / done 已完成
const filterStatus = ref('all')

const showEditor = ref(false)
const editingId = ref(null)
const draftTitle = ref('')
const draftContent = ref('')
const draftCategory = ref(normalizeCategory())

// 各分类条数
const countByCategory = computed(() => {
  const map = { all: notes.value.length }
  CATEGORIES.forEach((c) => {
    map[c.key] = notes.value.filter((n) => n.category === c.key).length
  })
  return map
})

// 各完成态条数
const countByStatus = computed(() => ({
  all: notes.value.length,
  active: notes.value.filter((n) => !n.done).length,
  done: notes.value.filter((n) => n.done).length
}))

const filteredNotes = computed(() => {
  let list = notes.value
  if (filterKey.value !== 'all') list = list.filter((n) => n.category === filterKey.value)
  if (filterStatus.value === 'active') list = list.filter((n) => !n.done)
  else if (filterStatus.value === 'done') list = list.filter((n) => n.done)
  return list
})

function switchFilter(key) {
  filterKey.value = key
}

function switchStatus(status) {
  filterStatus.value = status
}

function toggleDone(item) {
  toggleMemoDone(item.id)
  notes.value = listMemos()
}

function openCreate() {
  editingId.value = null
  draftTitle.value = ''
  draftContent.value = ''
  draftCategory.value = normalizeCategory()
  showEditor.value = true
}

function openEdit(item) {
  editingId.value = item.id
  draftTitle.value = item.title
  draftContent.value = item.content
  draftCategory.value = normalizeCategory(item.category)
  showEditor.value = true
}

function closeEditor() {
  showEditor.value = false
}

function pickCategory(key) {
  draftCategory.value = key
}

function save() {
  const title = draftTitle.value.trim()
  const content = draftContent.value.trim()
  if (!title && !content) {
    uni.showToast({ title: '标题和内容不能都为空', icon: 'none' })
    return
  }
  const payload = { title, content, category: draftCategory.value }
  if (editingId.value) {
    updateMemo(editingId.value, payload)
  } else {
    addMemo(payload)
  }
  notes.value = listMemos()
  closeEditor()
}

function onRemove(item) {
  uni.showModal({
    title: '删除备忘录',
    content: '确定删除这条备忘录吗？',
    confirmColor: '#ed4014',
    success: (res) => {
      if (res.confirm) {
        removeMemo(item.id)
        notes.value = listMemos()
      }
    }
  })
}

function cardTitle(item) {
  return item.title || '无标题'
}

function barStyle(item) {
  return { background: categoryByKey(item.category).color }
}
</script>

<template>
  <view class="page">
    <!-- 顶部操作栏 -->
    <view class="toolbar">
      <text class="count">共 {{ notes.length }} 条</text>
      <view class="add-btn" hover-class="add-btn-hover" @tap="openCreate">
        <text class="add-btn-text">＋ 新建</text>
      </view>
    </view>

    <!-- 分类筛选 -->
    <scroll-view scroll-x class="filter-bar" :show-scrollbar="false">
      <view class="filter-inner">
        <view
          class="chip"
          :class="{ 'chip-active': filterKey === 'all' }"
          @tap="switchFilter('all')"
        >
          <text class="chip-text">全部 {{ countByCategory.all }}</text>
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
          <text class="chip-text">{{ c.name }} {{ countByCategory[c.key] || 0 }}</text>
        </view>
      </view>
    </scroll-view>

    <!-- 完成态筛选 -->
    <view class="status-bar">
      <view
        class="status-chip"
        :class="{ 'status-active': filterStatus === 'all' }"
        @tap="switchStatus('all')"
      >
        <text class="status-text">全部 {{ countByStatus.all }}</text>
      </view>
      <view
        class="status-chip"
        :class="{ 'status-active': filterStatus === 'active' }"
        @tap="switchStatus('active')"
      >
        <text class="status-text">进行中 {{ countByStatus.active }}</text>
      </view>
      <view
        class="status-chip"
        :class="{ 'status-active': filterStatus === 'done' }"
        @tap="switchStatus('done')"
      >
        <text class="status-text">已完成 {{ countByStatus.done }}</text>
      </view>
    </view>

    <!-- 备忘录列表 -->
    <view v-if="filteredNotes.length" class="list">
      <view
        v-for="item in filteredNotes"
        :key="item.id"
        class="card"
        :class="{ 'card-done': item.done }"
        hover-class="card-hover"
        @tap="openEdit(item)"
      >
        <view class="card-bar" :style="barStyle(item)"></view>
        <view class="card-main">
          <view class="card-head">
            <view class="card-title-box">
              <view
                class="check"
                :class="{ 'check-done': item.done }"
                @tap.stop="toggleDone(item)"
              >
                <text v-if="item.done" class="check-icon">✓</text>
              </view>
              <text class="card-emoji">{{ categoryEmoji(item.category) }}</text>
              <text class="card-title">{{ cardTitle(item) }}</text>
            </view>
            <text class="del" @tap.stop="onRemove(item)">删除</text>
          </view>
          <text class="card-content">{{ item.content || '（无内容）' }}</text>
          <view class="card-foot">
            <text class="card-tag" :style="{ color: categoryByKey(item.category).color }">
              {{ categoryByKey(item.category).name }}
            </text>
            <text class="card-time">{{ item.done && item.completedAt ? formatTime(item.completedAt) : formatTime(item.updatedAt) }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-else class="empty">
      <text class="empty-icon">📝</text>
      <text class="empty-text">这一类还没有备忘</text>
      <text class="empty-sub">点击下面按钮记录一条</text>
      <view class="empty-btn" hover-class="empty-btn-hover" @tap="openCreate">
        <text class="empty-btn-text">＋ 新建备忘</text>
      </view>
    </view>

    <!-- 编辑弹层 -->
    <view v-if="showEditor" class="mask" @tap="closeEditor">
      <view class="panel" @tap.stop>
        <view class="panel-grabber"></view>
        <view class="panel-head">
          <text class="panel-title">{{ editingId ? '编辑备忘录' : '新建备忘录' }}</text>
        </view>

        <!-- 分类选择 -->
        <view class="category-picker">
          <view
            v-for="c in CATEGORIES"
            :key="c.key"
            class="pick"
            :class="{ 'pick-active': draftCategory === c.key }"
            :style="draftCategory === c.key ? { borderColor: c.color, background: c.color + '1a' } : {}"
            @tap="pickCategory(c.key)"
          >
            <text class="pick-emoji">{{ c.emoji }}</text>
            <text class="pick-text">{{ c.name }}</text>
          </view>
        </view>

        <input
          v-model="draftTitle"
          class="title-input"
          placeholder="标题"
          placeholder-class="input-ph"
          maxlength="50"
          confirm-type="next"
        />

        <textarea
          v-model="draftContent"
          class="content-input"
          placeholder="写点什么……"
          placeholder-class="input-ph"
          maxlength="2000"
          auto-height
        />

        <view class="panel-actions">
          <view class="btn btn-cancel" hover-class="btn-hover" @tap="closeEditor">
            <text class="btn-cancel-text">取消</text>
          </view>
          <view class="btn btn-primary" hover-class="btn-hover" @tap="save">
            <text class="btn-primary-text">保存</text>
          </view>
        </view>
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

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.count {
  font-size: 28rpx;
  color: #8a9099;
}

.add-btn {
  background: #3c78ff;
  border-radius: 999rpx;
  padding: 16rpx 32rpx;
  box-shadow: 0 6rpx 16rpx rgba(60, 120, 255, 0.28);
}

.add-btn-hover {
  opacity: 0.85;
}

.add-btn-text {
  color: #ffffff;
  font-size: 28rpx;
}

/* 分类筛选条 */
.filter-bar {
  white-space: nowrap;
  margin-bottom: 24rpx;
}

.filter-inner {
  display: flex;
  gap: 16rpx;
}

/* 完成态筛选 */
.status-bar {
  display: flex;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.status-chip {
  padding: 10rpx 24rpx;
  border-radius: 999rpx;
  background: #ffffff;
  border: 1rpx solid #eceef1;
}

.status-active {
  border-color: #3c78ff;
  background: #3c78ff1a;
}

.status-text {
  font-size: 26rpx;
  color: #4e5560;
}

.status-active .status-text {
  color: #1f2329;
  font-weight: 600;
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
  border-color: #3c78ff;
  background: #3c78ff1a;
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

.list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 28rpx 24rpx;
  display: flex;
  gap: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(31, 35, 41, 0.06);
  overflow: hidden;
}

.card-hover {
  opacity: 0.92;
}

.card-bar {
  width: 8rpx;
  border-radius: 8rpx;
  flex-shrink: 0;
}

.card-main {
  flex: 1;
  min-width: 0;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12rpx;
}

.card-title-box {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
}

.check {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  border: 2rpx solid #c0c4cc;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.check-done {
  background: #19be6b;
  border-color: #19be6b;
}

.check-icon {
  color: #ffffff;
  font-size: 24rpx;
  font-weight: 700;
}

.card-done {
  opacity: 0.62;
}

.card-done .card-title,
.card-done .card-content {
  text-decoration: line-through;
  color: #9aa0aa;
}

.card-emoji {
  font-size: 28rpx;
  flex-shrink: 0;
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1f2329;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.del {
  font-size: 25rpx;
  color: #ed4014;
  background: #fdeeee;
  border-radius: 12rpx;
  padding: 6rpx 18rpx;
  margin-left: 16rpx;
  flex-shrink: 0;
}

.card-content {
  display: block;
  font-size: 28rpx;
  color: #4e5560;
  line-height: 1.6;
  word-break: break-all;
  margin-bottom: 16rpx;
}

.card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-tag {
  font-size: 24rpx;
  font-weight: 600;
}

.card-time {
  font-size: 24rpx;
  color: #9aa0aa;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 180rpx;
}

.empty-icon {
  font-size: 80rpx;
  margin-bottom: 24rpx;
}

.empty-text {
  font-size: 30rpx;
  color: #4e5560;
  margin-bottom: 12rpx;
}

.empty-sub {
  font-size: 26rpx;
  color: #9aa0aa;
}

.empty-btn {
  margin-top: 28rpx;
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

/* 编辑弹层 */
.mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: flex-end;
  z-index: 999;
}

.panel {
  width: 100%;
  background: #ffffff;
  border-radius: 32rpx 32rpx 0 0;
  padding: 20rpx 28rpx calc(32rpx + env(safe-area-inset-bottom));
}

.panel-grabber {
  width: 64rpx;
  height: 8rpx;
  border-radius: 8rpx;
  background: #e5e7eb;
  margin: 0 auto 24rpx;
}

.panel-head {
  margin-bottom: 24rpx;
}

.panel-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1f2329;
}

.category-picker {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.pick {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 12rpx 24rpx;
  border-radius: 999rpx;
  border: 1rpx solid #eceef1;
  background: #f7f8fa;
}

.pick-active {
  border-style: solid;
}

.pick-emoji {
  font-size: 24rpx;
}

.pick-text {
  font-size: 26rpx;
  color: #4e5560;
}

.pick-active .pick-text {
  color: #1f2329;
  font-weight: 600;
}

.title-input {
  height: 88rpx;
  font-size: 32rpx;
  border-bottom: 1rpx solid #eceef1;
  margin-bottom: 24rpx;
}

.content-input {
  width: 100%;
  min-height: 240rpx;
  font-size: 30rpx;
  line-height: 1.6;
  background: #f5f6f8;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 32rpx;
}

.input-ph {
  color: #c0c4cc;
}

.panel-actions {
  display: flex;
  gap: 20rpx;
}

.btn {
  flex: 1;
  height: 88rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-hover {
  opacity: 0.85;
}

.btn-cancel {
  background: #f2f3f5;
}

.btn-cancel-text {
  color: #4e5560;
  font-size: 30rpx;
}

.btn-primary {
  background: #3c78ff;
  box-shadow: 0 6rpx 16rpx rgba(60, 120, 255, 0.28);
}

.btn-primary-text {
  color: #ffffff;
  font-size: 30rpx;
}
</style>
