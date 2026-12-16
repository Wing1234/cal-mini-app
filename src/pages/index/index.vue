<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'

const entries = [
  {
    url: '/pages/calculator/calculator',
    icon: '🧮',
    title: '计算器',
    desc: '科学计算与历史记录',
    theme: 'blue'
  },
  {
    url: '/pages/memo/memo',
    icon: '📝',
    title: '备忘录',
    desc: '待办记录与完成勾选',
    theme: 'green'
  },
  {
    url: '/pages/calendar/calendar',
    icon: '📅',
    title: '日历',
    desc: '月视图与节日标记',
    theme: 'purple'
  }
]

// 首次进入引导弹窗
const showGuide = ref(false)

onShow(() => {
  const shown = uni.getStorageSync('guide_shown')
  if (!shown) showGuide.value = true
})

function closeGuide() {
  showGuide.value = false
  uni.setStorageSync('guide_shown', 1)
}

// 底部 tab 页：必须用 switchTab 跳转
const TAB_PATHS = ['/pages/memo/memo', '/pages/calendar/calendar', '/pages/profile/profile']

function go(url) {
  if (TAB_PATHS.includes(url)) {
    uni.switchTab({ url })
  } else {
    uni.navigateTo({ url })
  }
}
</script>

<template>
  <view class="page">
    <!-- 顶部横幅 -->
    <view class="hero">
      <view class="hero-deco hero-deco-1"></view>
      <view class="hero-deco hero-deco-2"></view>
      <text class="hero-title">记算日历</text>
      <text class="hero-sub">计算器 · 备忘录 · 日历，数据均保存在本地</text>
    </view>

    <!-- 功能入口 -->
    <view class="entry-list">
      <view
        v-for="item in entries"
        :key="item.url"
        class="entry"
        hover-class="entry-hover"
        @tap="go(item.url)"
      >
        <view class="entry-icon" :class="'entry-' + item.theme">
          <text class="entry-emoji">{{ item.icon }}</text>
        </view>
        <view class="entry-body">
          <text class="entry-title">{{ item.title }}</text>
          <text class="entry-desc">{{ item.desc }}</text>
        </view>
        <text class="entry-arrow">›</text>
      </view>
    </view>

    <!-- 首次进入引导弹窗 -->
    <view v-if="showGuide" class="guide-mask" @tap="closeGuide">
      <view class="guide-panel" @tap.stop>
        <view class="guide-close" @tap="closeGuide">
          <text class="guide-close-icon">×</text>
        </view>
        <view class="guide-badge">
          <text class="guide-badge-emoji">📅</text>
        </view>
        <text class="guide-title">欢迎使用记算日历</text>
        <text class="guide-desc">一站式搞定计算、备忘与日程安排</text>
        <view class="guide-btn" hover-class="guide-btn-hover" @tap="closeGuide">
          <text class="guide-btn-text">开始体验</text>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 32rpx 24rpx calc(48rpx + env(safe-area-inset-bottom));
}

/* 顶部横幅 */
.hero {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #dbeafe 0%, #eef4ff 55%, #f3f7ff 100%);
  border-radius: 28rpx;
  padding: 48rpx 36rpx;
  margin-bottom: 32rpx;
}

.hero-deco {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.55);
}

.hero-deco-1 {
  width: 160rpx;
  height: 160rpx;
  top: -60rpx;
  right: -40rpx;
}

.hero-deco-2 {
  width: 90rpx;
  height: 90rpx;
  bottom: -30rpx;
  right: 90rpx;
  background: rgba(255, 255, 255, 0.4);
}

.hero-title {
  position: relative;
  display: block;
  font-size: 46rpx;
  font-weight: 700;
  color: #1f2329;
  margin-bottom: 12rpx;
}

.hero-sub {
  position: relative;
  font-size: 26rpx;
  color: #6b7280;
}

/* 功能入口 */
.entry-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.entry {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 32rpx 28rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(31, 35, 41, 0.06);
}

.entry-hover {
  transform: scale(0.98);
  opacity: 0.92;
}

.entry-icon {
  width: 96rpx;
  height: 96rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.entry-blue {
  background: #e8f0ff;
}

.entry-green {
  background: #e6f7ee;
}

.entry-purple {
  background: #f0eaff;
}

.entry-emoji {
  font-size: 44rpx;
}

.entry-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  min-width: 0;
}

.entry-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1f2329;
}

.entry-desc {
  font-size: 25rpx;
  color: #8a9099;
  line-height: 1.5;
}

.entry-arrow {
  font-size: 44rpx;
  color: #c0c4cc;
  flex-shrink: 0;
}

/* 引导弹窗 */
.guide-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  padding: 0 56rpx;
}

.guide-panel {
  position: relative;
  width: 100%;
  background: #ffffff;
  border-radius: 32rpx;
  padding: 56rpx 36rpx 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 20rpx 60rpx rgba(15, 23, 42, 0.25);
}

.guide-close {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.guide-close-icon {
  font-size: 36rpx;
  color: #9aa0aa;
}

.guide-badge {
  width: 112rpx;
  height: 112rpx;
  border-radius: 28rpx;
  background: #e8f0ff;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 28rpx;
}

.guide-badge-emoji {
  font-size: 56rpx;
}

.guide-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #1f2329;
  margin-bottom: 16rpx;
}

.guide-desc {
  font-size: 27rpx;
  color: #6b7280;
  text-align: center;
  line-height: 1.6;
  margin-bottom: 36rpx;
}

.guide-btn {
  width: 100%;
  height: 92rpx;
  border-radius: 999rpx;
  background: #3c78ff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 20rpx rgba(60, 120, 255, 0.3);
}

.guide-btn-hover {
  opacity: 0.88;
}

.guide-btn-text {
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 600;
}
</style>
