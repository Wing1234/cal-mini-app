<script setup>
const entries = [
  {
    url: '/pages/calculator/calculator',
    icon: '🧮',
    title: '自定义计算器',
    desc: '四则运算、百分号、正负号、退格与除零保护',
    theme: 'blue'
  },
  {
    url: '/pages/memo/memo',
    icon: '📝',
    title: '备忘录',
    desc: '新建、编辑、删除，数据本地缓存持久化',
    theme: 'green'
  },
  {
    url: '/pages/calendar/calendar',
    icon: '📅',
    title: '日历',
    desc: '月视图切换、今日标记，按天查看备忘',
    theme: 'purple'
  }
]

function go(url) {
  uni.navigateTo({ url })
}
</script>

<template>
  <view class="page">
    <!-- 顶部横幅 -->
    <view class="hero">
      <text class="hero-title">实用工具集</text>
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
  </view>
</template>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 32rpx 24rpx calc(48rpx + env(safe-area-inset-bottom));
}

.hero {
  background: linear-gradient(135deg, #e8f0ff 0%, #f3f7ff 100%);
  border-radius: 28rpx;
  padding: 44rpx 36rpx;
  margin-bottom: 32rpx;
}

.hero-title {
  display: block;
  font-size: 44rpx;
  font-weight: 700;
  color: #1f2329;
  margin-bottom: 12rpx;
}

.hero-sub {
  font-size: 26rpx;
  color: #6b7280;
}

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
</style>
