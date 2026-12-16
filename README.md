# 记算日历（uni-app / Vue3 · 微信小程序）

一个可编译到微信小程序的 uni-app（Vue3 `<script setup>`）工具型小程序，集**科学计算器、备忘录、日历**于一体；备忘数据通过 `uni.storage` **本地缓存持久化**，关闭重开不丢失，默认不上传服务器。

- 应用名称：记算日历
- 技术栈：uni-app 3 + Vue3 `<script setup>` + Vite 5 + SCSS
- 目标平台：微信小程序（同时可构建 H5）
- 小程序 AppID：`wx49d21e4d2a4598e0`（已写入 `src/manifest.json` 的 `mp-weixin.appid`）

## 功能一览

| 模块 | 说明 |
| --- | --- |
| 科学计算器 | 四则、幂、括号、一元负号；sin/cos/tan/ln/log、√、平方、阶乘、倒数、常数 π/e；DEG/RAD 角度弧度切换；历史记录回填；除零与非法表达式保护；浮点尾差修正；长数字自适应字号 |
| 备忘录 | 新建 / 编辑 / 删除 / **勾选完成**；列表按更新时间倒序；全部 / 进行中 / 已完成 状态筛选；五类场景分类（工作 / 生活 / 学习 / 购物 / 健康）；本地存储持久化 |
| 日历 | 月视图、上下月切换、回到今天、今日与选中态高亮；**公历 + 农历主要节日标识**；有备忘的日期带分类色圆点；按天展示备忘；底部卡通助手以打字机形式逐字播报当日安排或引导提示 |
| 我的 | 信息卡片、功能入口菜单、清除本地缓存（二次确认）、关于弹窗 |

## 导航结构

底部 tabBar 三个标签页，其余为二级页：

```
底部 tabBar（uni.switchTab）
├── 备忘   pages/memo/memo
├── 日历   pages/calendar/calendar
└── 我的   pages/profile/profile

二级页 / 入口（uni.navigateTo）
├── 首页   pages/index/index     品牌横幅 + 功能入口卡片 + 首次进入引导弹窗（非 tab）
└── 计算器 pages/calculator/calculator
```

> tab 页之间跳转必须用 `uni.switchTab`；跳转二级页用 `uni.navigateTo`。跳转判断已在首页与「我的」页封装。

## 目录结构

```
cal-mini-app/
├── index.html                  # H5 入口（CLI 模式）
├── package.json
├── vite.config.js
├── docs/
│   └── 规划与后台准备清单.md     # 后台管理落地准备（服务器 / 域名 / 鉴权 / 接口文档 / 审核流程）
└── src/
    ├── main.js                 # createSSRApp 入口
    ├── App.vue                 # 全局样式与生命周期
    ├── pages.json              # 页面注册、tabBar 与导航栏配置
    ├── manifest.json           # 小程序 / H5 应用配置（appid）
    ├── uni.scss                # 全局 SCSS 变量
    ├── pages/
    │   ├── index/index.vue     # 首页：横幅、入口卡片、引导弹窗
    │   ├── memo/memo.vue       # 备忘录：勾选完成、分类与状态筛选、编辑弹层
    │   ├── calendar/calendar.vue # 日历：月视图、节日、备忘对照、打字机助手
    │   ├── profile/profile.vue # 我的：信息卡片、菜单、清缓存、关于
    │   └── calculator/calculator.vue # 科学计算器
    ├── static/
    │   ├── assistant.png       # 日历卡通助手形象（透明底）
    │   └── tabbar/             # tabBar 未选中 / 选中图标（6 张）
    └── utils/
        ├── calculator.js        # 表达式求值器（递归下降）+ 计算器模型，与 UI 解耦，可单测
        ├── lunar.js             # 公历转农历（1900-2100 压缩表）
        ├── holidays.js          # 公历 / 农历主要节日表与判定
        ├── memoStore.js         # 备忘录本地存储层（增删改查 / 完成态 / 时间格式化 / 日期分组）
        └── categories.js        # 场景分类配置（工作/生活/学习/购物/健康，颜色与图标）
```

## 运行方式

### 方式一：CLI（Vite，本工程实际使用）

```bash
npm install
npm run dev:mp-weixin      # 开发模式，产物 dist/dev/mp-weixin
npm run build:mp-weixin     # 生产构建，产物 dist/build/mp-weixin
npm run dev:h5              # H5 开发模式
npm run build:h5            # H5 生产构建
```

然后用微信开发者工具导入 `dist/dev/mp-weixin`（或 `dist/build/mp-weixin`）目录即可预览；上传发布在开发者工具中完成。

> 依赖已锁定可构建版本（`@dcloudio/*` 统一 `3.0.0-alpha-5030820261124002`、`vite 5.2.8`、`sass ^1.77.0`、`vue ^3.4.21`）。国内网络安装慢可加镜像：`npm install --registry=https://registry.npmmirror.com`。

### 方式二：HBuilderX

1. 用 HBuilderX 打开工程根目录。
2. 在 `src/manifest.json` 的「微信小程序配置」里确认 AppID（未填可先用测试号）。
3. **运行 → 运行到小程序模拟器 → 微信开发者工具** 预览。
4. **发行 → 小程序 - 微信**，导入产物目录上传。

## 数据模型

备忘录记录结构（存储 Key：`memo_list`）：

```js
{
  id: 'string',          // 本地生成的唯一 ID
  title: 'string',       // 标题（可与内容二选一）
  content: 'string',     // 正文
  category: 'work|life|study|shop|health', // 场景分类
  done: false,          // 是否勾选完成
  completedAt: null,    // 完成时间戳（取消完成时清空）
  createdAt: 0,          // 创建时间戳
  updatedAt: 0           // 更新时间戳
}
```

- 读写均做了 `try/catch` 兜底；旧数据自动回退默认分类与未完成态。
- 引导标记 Key：`guide_shown`（首次进入首页弹窗，关闭后不再弹出）。

## 功能细节

### 备忘录（`utils/memoStore.js` + `pages/memo/memo.vue`）

- 点击圆形勾选框切换完成态；完成卡片置灰、标题与内容加删除线，并记录 `completedAt`。
- 状态筛选：全部 / 进行中 / 已完成，各自显示条数；分类筛选 chips 与状态筛选可叠加。
- 编辑弹层支持选择分类；标题与内容允许仅填其一，都为空时拦截保存并提示。
- 删除有二次确认弹窗；空状态引导新建；时间格式 `YYYY-MM-DD HH:mm`。

### 日历（`pages/calendar/calendar.vue`）

- 6×7 月视图自动补齐上下月日期；上 / 下月切换、一键回到今天；今日描边高亮、选中日主色填充。
- 节日标识：`lunar.js` 完成 1900-2100 公历转农历，`holidays.js` 判定公历与农历主要节日（春节、元宵、端午、七夕、中秋、重阳、腊八、除夕，以及元旦、妇女节、劳动节、儿童节、教师节、国庆、圣诞等），格子内红字标注。
- 有备忘的日期下方显示对应分类颜色圆点；顶部分类 chips 可按场景筛选，点选日期在下方列出当天备忘。
- 底部卡通助手：选中日期有备忘时逐字敲出安排；无备忘时输出引导提示语；文字末尾跟随一条闪烁的细竖线光标。

### 计算器（`utils/calculator.js` + `pages/calculator/calculator.vue`）

- 递归下降解析，支持四则、幂（右结合）、括号、一元负号、常数 π/e。
- 科学函数：sin / cos / tan（DEG / RAD 可切换）、ln、log₁₀、√、平方 ²、阶乘 !、倒数 1/x。
- 等号后保存算式与结果，面板点按回填继续计算，最多保留 50 条；`normalize()` 用 `toPrecision(12)` 消除 `0.1 + 0.2 = 0.30000000000000004` 这类二进制尾差。
- 除零、括号不匹配、非法字符、阶乘非整数等进入错误态并提示原因。

## 已验证逻辑

核心逻辑与 UI 解耦，已用 Node 跑过断言（临时脚本，未随工程交付）：

- 计算器求值器：四则与优先级、括号、幂右结合、√/平方/阶乘、sin/cos/tan/ln/log、常数、负号、复合表达式、除零/括号/非法字符错误、浮点尾差 —— 26 项通过。
- 计算器模型：按键链路、结果承接、sin(30°)、√16、5²、括号、历史回填、DEG/RAD 切换、除零错误态 —— 11 项通过。
- 农历与节日：对照 2024-2026 已知日期校验农历换算，以及春节、除夕、元宵、端午、七夕、中秋、重阳、腊八、元旦、劳动节、国庆、圣诞等 —— 19 项通过。
- 备忘录：新增、倒序排序、更新标题 / 内容、删除、完成态翻转、旧数据分类兜底、时间格式化 —— 7 项通过。

> 页面渲染、弹层交互与小程序 storage 行为需在微信开发者工具中做一次模拟器 / 真机回归。

## 可扩展点

- **云同步 / 后台管理**：`memoStore.js` 已把数据访问收敛到独立模块，后续可在该层替换为云开发或后端接口，页面无需改动；后台落地准备见 `docs/规划与后台准备清单.md`。
- **历史记录持久化**：当前历史仅存内存（上限 50 条），重启清空；后续可在 `equals()` 时写入 `uni.storage`。
- **Uni UI 组件**：当前使用基础组件（`view/text/input/textarea`）自包含样式；如需替换为 Uni UI，可在 `pages.json` 配置 `easycom` 引入 `@dcloudio/uni-ui`。
- **二十四节气 / 法定调休**：节气需天文算法，法定放假安排需联网公告，本轮未做，可作为后续扩展。
