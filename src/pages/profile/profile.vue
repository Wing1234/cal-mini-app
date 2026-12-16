<script setup>
import { ref } from 'vue'

const version = '1.0.0'

const menus = [
  {
    key: 'calculator',
    icon: '🧮',
    title: '科学计算器',
    desc: '四则、函数、幂与历史记录',
    type: 'navigate',
    url: '/pages/calculator/calculator'
  },
  {
    key: 'memo',
    icon: '📝',
    title: '我的备忘',
    desc: '待办记录与完成勾选',
    type: 'tab',
    url: '/pages/memo/memo'
  },
  {
    key: 'calendar',
    icon: '📅',
    title: '日程日历',
    desc: '月视图、节日与备忘对照',
    type: 'tab',
    url: '/pages/calendar/calendar'
  }
]

function onMenu(item) {
  if (item.type === 'tab') {
    uni.switchTab({ url: item.url })
  } else {
    uni.navigateTo({ url: item.url })
  }
}

function clearCache() {
  uni.showModal({
    title: '清除本地缓存',
    content: '将删除本地保存的备忘记录与引导标记，且不可恢复，确定继续吗？',
    confirmColor: '#ed4014',
    success: (res) => {
      if (res.confirm) {
        uni.removeStorageSync('memo_list')
        uni.removeStorageSync('guide_shown')
        uni.showToast({ title: '已清除', icon: 'none' })
      }
    }
  })
}

function about() {
  uni.showModal({
    title: '关于记算日历',
    content: '记算日历 · 计算器 / 备忘录 / 日历三合一工具，数据默认保存在本机。版本 v' + version,
    showCancel: false
  })
}
</script>

<template>
  <view class="page">
    <!-- 用户信息卡片 -->
    <view class="profile-card">
      <view class="avatar">
        <text class="avatar-emoji">🧑‍💻</text>
      </view>
      <view class="profile-body">
        <text class="profile-name">记算日历</text>
        <text class="profile-sub">本地工具 · 数据不上传</text>
      </view>
      <text class="version">v{{ version }}</text>
    </view>

    <!-- 功能菜单 -->
    <view class="menu-list">
      <view
        v-for="item in menus"
        :key="item.key"
        class="menu"
        hover-class="menu-hover"
        @tap="onMenu(item)"
      >
        <view class="menu-icon">
          <text class="menu-emoji">{{ item.icon }}</text>
        </view>
        <view class="menu-body">
          <text class="menu-title">{{ item.title }}</text>
          <text class="menu-desc">{{ item.desc }}</text>
        </view>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <!-- 其他操作 -->
    <view class="menu-list">
      <view class="menu" hover-class="menu-hover" @tap="clearCache">
        <view class="menu-icon menu-icon-warn">
          <text class="menu-emoji">🗑️</text>
        </view>
        <view class="menu-body">
          <text class="menu-title">清除本地缓存</text>
          <text class="menu-desc">删除本机备忘与引导标记</text>
        </view>
      </view>
      <view class="menu" hover-class="menu-hover" @tap="about">
        <view class="menu-icon">
          <text class="menu-emoji">ℹ️</text>
        </view>
        <view class="menu-body">
          <text class="menu-title">关于记算日历</text>
          <text class="menu-desc">版本与说明</text>
        </view>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <text class="footer">数据仅保存在本机，清除前请先确认</text>
  </view>
</template>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 32rpx 24rpx calc(48rpx + env(safe-area-inset-bottom));
}

.profile-card {
  background: linear-gradient(135deg, #dbeafe 0%, #eef4ff 55%, #f3f7ff 100%);
  border-radius: 28rpx;
  padding: 40rpx 32rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-bottom: 32rpx;
}

.avatar {
  width: 104rpx;
  height: 104rpx;
  border-radius: 28rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.avatar-emoji {
  font-size: 52rpx;
}

.profile-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  min-width: 0;
}

.profile-name {
  font-size: 36rpx;
  font-weight: 700;
  color: #1f2329;
}

.profile-sub {
  font-size: 25rpx;
  color: #6b7280;
}

.version {
  font-size: 24rpx;
  color: #8a9099;
  flex-shrink: 0;
}

.menu-list {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 8rpx 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(31, 35, 41, 0.06);
}

.menu {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 28rpx 0;
  border-bottom: 1rpx solid #f2f3f5;
}

.menu:last-child {
  border-bottom: none;
}

.menu-hover {
  opacity: 0.9;
}

.menu-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 20rpx;
  background: #f0f5ff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.menu-icon-warn {
  background: #fdeeee;
}

.menu-emoji {
  font-size: 40rpx;
}

.menu-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}

.menu-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1f2329;
}

.menu-desc {
  font-size: 24rpx;
  color: #8a9099;
}

.menu-arrow {
  font-size: 40rpx;
  color: #c0c4cc;
  flex-shrink: 0;
}

.footer {
  display: block;
  text-align: center;
  font-size: 23rpx;
  color: #9aa0aa;
  margin-top: 16rpx;
}
</style>
