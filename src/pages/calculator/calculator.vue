<script setup>
import { ref, computed } from 'vue'
import { CalculatorModel } from '../../utils/calculator.js'

const model = new CalculatorModel()

// 响应式快照，驱动视图更新
const state = ref({
  display: model.display,
  expression: model.expr,
  cursor: model.cursor,
  mode: model.mode,
  history: model.history
})

const showHistory = ref(false)

function sync() {
  state.value = {
    display: model.display,
    expression: model.expr,
    cursor: model.cursor,
    mode: model.mode,
    history: [...model.history]
  }
}

// 输入框手动键入 / 光标移动时回写
function onExprInput(e) {
  const value = e.detail.value
  model.expr = value
  model.setCursor(e.detail.cursor !== undefined ? e.detail.cursor : value.length)
  sync()
}

// 科学函数键
const funcRows = [
  [
    { label: 'sin', type: 'func', action: 'sin' },
    { label: 'cos', type: 'func', action: 'cos' },
    { label: 'tan', type: 'func', action: 'tan' },
    { label: 'ln', type: 'func', action: 'ln' }
  ],
  [
    { label: 'log', type: 'func', action: 'log' },
    { label: '√', type: 'prefix', action: '√' },
    { label: 'x²', type: 'postfix', action: 'sq' },
    { label: 'n!', type: 'postfix', action: 'fact' }
  ],
  [
    { label: '(', type: 'paren', action: '(' },
    { label: ')', type: 'paren', action: ')' },
    { label: '1/x', type: 'reciprocal', action: 'reciprocal' },
    { label: 'π', type: 'const', action: 'pi' }
  ],
  [
    { label: 'e', type: 'const', action: 'e' },
    { label: 'x^y', type: 'op', action: '^' },
    { label: '±', type: 'negate', action: 'negate' },
    { label: '⌫', type: 'back', action: 'backspace' }
  ]
]

// 基础键
const basicRows = [
  [
    { label: '7', type: 'num', action: '7' },
    { label: '8', type: 'num', action: '8' },
    { label: '9', type: 'num', action: '9' },
    { label: '÷', type: 'op', action: '÷' }
  ],
  [
    { label: '4', type: 'num', action: '4' },
    { label: '5', type: 'num', action: '5' },
    { label: '6', type: 'num', action: '6' },
    { label: '×', type: 'op', action: '×' }
  ],
  [
    { label: '1', type: 'num', action: '1' },
    { label: '2', type: 'num', action: '2' },
    { label: '3', type: 'num', action: '3' },
    { label: '-', type: 'op', action: '-' }
  ],
  [
    { label: '.', type: 'dot', action: '.' },
    { label: '0', type: 'num', action: '0' },
    { label: '=', type: 'equal', action: 'equals' },
    { label: '+', type: 'op', action: '+' }
  ]
]

function onKey(key) {
  switch (key.type) {
    case 'num':
      model.inputDigit(key.action)
      break
    case 'dot':
      model.inputDot()
      break
    case 'op':
      model.inputOperator(key.action)
      break
    case 'equal':
      model.equals()
      break
    case 'func':
      model.applyFunction(key.action)
      break
    case 'postfix':
      model.applyPostfix(key.action)
      break
    case 'prefix':
      model.applyPrefix(key.action)
      break
    case 'paren':
      model.inputParenthesis(key.action)
      break
    case 'reciprocal':
      model.applyReciprocal()
      break
    case 'const':
      model.inputConstant(key.action)
      break
    case 'negate':
      model.toggleSign()
      break
    case 'back':
      model.backspace()
      break
    case 'clear':
      model.clearAll()
      break
  }
  sync()
}

function toggleMode() {
  model.toggleMode()
  sync()
}

function clearAll() {
  model.clearAll()
  sync()
}

function toggleHistory() {
  showHistory.value = !showHistory.value
}

function recall(item) {
  model.recall(item)
  showHistory.value = false
  sync()
}

// 根据结果长度自适应主显示字号
const displayClass = computed(() => {
  const len = state.value.display.length
  if (len > 14) return 'display display-xs'
  if (len > 10) return 'display display-sm'
  return 'display'
})
</script>

<template>
  <view class="page">
    <!-- 顶部工具条：角度/弧度 + 历史 -->
    <view class="topbar">
      <view class="mode-btn" hover-class="btn-hover" @tap="toggleMode">
        <text class="mode-text">{{ state.mode }}</text>
      </view>
      <view class="topbar-right">
        <view class="ghost-btn" hover-class="btn-hover" @tap="clearAll">
          <text class="ghost-text">AC</text>
        </view>
        <view class="ghost-btn" hover-class="btn-hover" @tap="toggleHistory">
          <text class="ghost-text">历史</text>
        </view>
      </view>
    </view>

    <!-- 显示屏：表达式为可聚焦、可定位光标的输入框 -->
    <view class="screen">
      <input
        class="expression-input"
        :value="state.expression"
        :cursor="state.cursor"
        confirm-type="done"
        :adjust-position="false"
        :disable-default-padding="true"
        placeholder="0"
        placeholder-class="expr-ph"
        @input="onExprInput"
      />
      <view :class="displayClass">{{ state.display }}</view>
    </view>

    <!-- 历史面板 -->
    <view v-if="showHistory" class="history-panel">
      <view v-if="!state.history.length" class="history-empty">
        <text class="history-empty-text">暂无计算记录</text>
      </view>
      <view v-for="(item, i) in state.history" :key="i" class="history-item" hover-class="btn-hover" @tap="recall(item)">
        <text class="history-expr">{{ item.expr }} =</text>
        <text class="history-result">{{ item.result }}</text>
      </view>
    </view>

    <!-- 键盘 -->
    <view v-else class="keypad">
      <view v-for="(row, ri) in funcRows" :key="'f' + ri" class="row">
        <view
          v-for="(key, ki) in row"
          :key="'f' + ri + '-' + ki"
          class="key key-func"
          hover-class="key-hover"
          @tap="onKey(key)"
        >
          <text class="key-text key-text-func">{{ key.label }}</text>
        </view>
      </view>

      <view v-for="(row, ri) in basicRows" :key="'b' + ri" class="row">
        <view
          v-for="(key, ki) in row"
          :key="'b' + ri + '-' + ki"
          class="key"
          :class="'key-' + key.type"
          hover-class="key-hover"
          @tap="onKey(key)"
        >
          <text class="key-text">{{ key.label }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, #23272f 0%, #16181d 100%);
  padding: 32rpx 24rpx calc(32rpx + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.topbar-right {
  display: flex;
  gap: 16rpx;
}

.mode-btn {
  background: #333842;
  border-radius: 16rpx;
  padding: 10rpx 24rpx;
}

.mode-text {
  font-size: 26rpx;
  color: #3c78ff;
  font-weight: 600;
}

.ghost-btn {
  background: #333842;
  border-radius: 16rpx;
  padding: 10rpx 24rpx;
}

.ghost-text {
  font-size: 26rpx;
  color: #c0c4cc;
}

.screen {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: flex-end;
  padding: 32rpx 16rpx;
  overflow: hidden;
}

.expression-input {
  width: 100%;
  min-height: 44rpx;
  font-size: 30rpx;
  color: #8a9099;
  margin-bottom: 16rpx;
  word-break: break-all;
  text-align: right;
  background: transparent;
  border: none;
  padding: 0;
}

.expr-ph {
  color: #5a6068;
}

.display {
  font-size: 80rpx;
  font-weight: 300;
  color: #ffffff;
  word-break: break-all;
  text-align: right;
  line-height: 1.2;
}

.display-sm {
  font-size: 58rpx;
}

.display-xs {
  font-size: 42rpx;
}

.history-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  overflow-y: auto;
  padding: 16rpx 0;
}

.history-empty {
  padding-top: 120rpx;
  align-items: center;
}

.history-empty-text {
  color: #8a9099;
  font-size: 28rpx;
}

.history-item {
  background: #2b2f38;
  border-radius: 20rpx;
  padding: 24rpx 28rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.history-expr {
  font-size: 26rpx;
  color: #8a9099;
  word-break: break-all;
}

.history-result {
  font-size: 36rpx;
  color: #ffffff;
  font-weight: 600;
  text-align: right;
}

.keypad {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.row {
  display: flex;
  gap: 16rpx;
}

.key {
  flex: 1;
  height: 108rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #333842;
}

.key-hover {
  transform: scale(0.94);
  opacity: 0.85;
}

.key-func {
  background: #2b2f38;
  height: 92rpx;
  border-radius: 20rpx;
}

.key-num {
  background: #3a3f4b;
}

.key-op {
  background: #ff9f0a;
}

.key-equal {
  background: #ff9f0a;
}

.key-dot {
  background: #3a3f4b;
}

.key-text {
  font-size: 40rpx;
  color: #ffffff;
}

.key-text-func {
  font-size: 28rpx;
  color: #aeb6c2;
}

.key-op .key-text,
.key-equal .key-text {
  font-size: 44rpx;
  font-weight: 600;
}
</style>
