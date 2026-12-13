# 计算器 · 备忘录 · 日历（uni-app / Vue3）

一个可编译到微信小程序的 uni-app（Vue3 `<script setup>`）工程，包含三个独立功能：

* **科学计算器**：四则、幂、括号、一元负号；函数 sin/cos/tan/ln/log、√、平方、阶乘、倒数、常数 π/e；支持 DEG/RAD 角度弧度切换、历史记录回填、除零与非法表达式保护、浮点尾差修正、长数字自适应字号。

* **备忘录**：新建 / 编辑 / 删除，列表按更新时间倒序，数据通过 `uni.storage` **本地缓存持久化**，关闭重开不丢失。

* **日历**：月视图、上 / 下月切换、回到今天、今日与选中态高亮；**公历 + 农历主要节日标识**（春节、元宵、端午、七夕、中秋、重阳、腊八、除夕及元旦、劳动节、国庆等）；有备忘的日期带圆点标记，下方按天展示备忘。

## 目录结构



```
mini-app/
├── index.html                  # H5 入口（CLI 模式）
├── package.json
├── vite.config.js
└── src/
    ├── main.js                 # createSSRApp 入口
    ├── App.vue                 # 全局样式与生命周期
    ├── pages.json              # 页面注册与导航栏配置
    ├── manifest.json           # 小程序 / H5 应用配置（appid 留空待填）
    ├── uni.scss                # 全局 SCSS 变量
    ├── pages/
    │   ├── index/index.vue     # 首页：三个功能入口
    │   ├── calculator/         # 计算器页面
    │   ├── memo/               # 备忘录页面
    │   └── calendar/           # 日历页面
    └── utils/
        ├── calculator.js       # 表达式求值器（递归下降）+ 计算器模型，与 UI 解耦，可单测
        ├── lunar.js            # 公历转农历（1900-2100 压缩表）
        ├── holidays.js         # 公历 / 农历主要节日表与判定
        ├── memoStore.js        # 备忘录本地存储层（增删改查 + 时间格式化 + 日期分组）
        └── categories.js       # 场景分类配置（工作/生活/学习/购物/健康，颜色与图标）
```

## 运行方式

### 方式一：HBuilderX（推荐，无需手动装 CLI 依赖）



1. 用 HBuilderX 打开 `mini-app` 目录。

2. 在 `src/manifest.json` 的「微信小程序配置」里填入自己的 AppID（不填可先用测试号）。

3. 菜单 **运行 → 运行到小程序模拟器 → 微信开发者工具**，即可在微信开发者工具中预览。

4. 发布：**发行 → 小程序 - 微信**，产物在 `unpackage/dist/build/mp-weixin`，导入微信开发者工具上传。

### 方式二：CLI（Vite）



```
npm install
npm run dev:mp-weixin      # 开发模式，产物 dist/dev/mp-weixin
npm run build:mp-weixin   # 生产构建
```

然后用微信开发者工具导入 `dist/dev/mp-weixin`（或 `dist/build/mp-weixin`）目录。

> 依赖已锁定可构建版本（`@dcloudio/*` 统一 `3.0.0-alpha-5030820261124002`、`vite 5.2.8`、`sass ^1.77.0`）。国内网络若安装慢，可加镜像：`npm install --registry=https://registry.npmmirror.com`。本工程已通过 `npm run build:mp-weixin` 构建验证，产物在 `dist/build/mp-weixin`。

## 功能说明

### 计算器（`utils/calculator.js` + `pages/calculator/calculator.vue`）



* **表达式求值器**：递归下降解析，支持四则、幂（右结合）、括号、一元负号、常数 π/e。

* **科学函数**：sin / cos / tan（DEG 角度 / RAD 弧度可切换）、ln、log₁₀、√、平方 ²、阶乘 !、倒数 1/x。

* **历史记录**：等号后保存算式与结果，面板列出，点按回填继续计算；最多保留 50 条。

* `normalize()` 用 `toPrecision(12)` 消除 `0.1 + 0.2 = 0.30000000000000004` 这类二进制尾差。

* 除零、括号不匹配、非法字符、阶乘非整数等进入「错误」态并提示原因。

### 备忘录（`utils/memoStore.js` + `pages/memo/memo.vue`）



* 记录结构：`{ id, title, content, category, createdAt, updatedAt }`。

* 存储 Key：`memo_list`，读写均做了 `try/catch` 兜底。

* 列表按 `updatedAt` 倒序；卡片点击进入编辑，删除有二次确认弹窗。

* 标题与内容允许仅填其一；都为空时拦截保存并提示。

* 空状态引导新建；时间格式 `YYYY-MM-DD HH:mm`。

* **场景分类（P0）**：内置工作 / 生活 / 学习 / 购物 / 健康 五类，编辑时选择；顶部分类 chips 筛选并显示各类条数；卡片色条、图标、标签按分类着色；旧数据自动回退「生活」类。

### 日历（`pages/calendar/calendar.vue`）

* 月视图 6×7 格子，自动补齐上下月日期；支持上 / 下月切换、一键回到今天。
* **节日标识**：`lunar.js` 完成 1900-2100 公历转农历，`holidays.js` 判定公历与农历主要节日（春节、元宵、端午、七夕、中秋、重阳、腊八、除夕，以及元旦、妇女节、劳动节、儿童节、教师节、国庆、圣诞等），格子内以红字标注。
* 今日描边高亮、选中日主色填充；有备忘的日期下方显示对应分类颜色的圆点。
* 顶部分类 chips 可按场景筛选日历与当天列表；复用 `memoStore` 的 `dateKey()` 按创建日期分组，点选日期在下方列出当天备忘，点击可跳转备忘录页。

## 已验证逻辑

核心逻辑与 UI 解耦，已用 Node 跑过断言（临时脚本，未随工程交付）：



* 计算器求值器：四则与优先级、括号、幂右结合、√/平方/阶乘、sin/cos/tan/ln/log、常数、负号、复合表达式、除零/括号/非法字符错误、浮点尾差 —— 26 项通过。

* 计算器模型：按键链路、结果承接、sin(30°)、√16、5²、括号、历史回填、DEG/RAD 切换、除零错误态 —— 11 项通过。

* 农历与节日：对照 2024-2026 已知日期校验农历换算，以及春节、除夕、元宵、端午、七夕、中秋、重阳、腊八、元旦、劳动节、国庆、圣诞等 —— 19 项通过。

* 备忘录：新增、倒序排序、更新标题 / 内容、删除、旧数据分类兜底、时间格式化 —— 7 项通过。

> 说明：页面渲染、弹层交互与小程序 storage 行为需在微信开发者工具中做一次真机 / 模拟器回归。

## 可扩展点



* **接入 Uni UI**：当前使用基础组件（`view/text/input/textarea`）自包含样式，便于直接运行；如需替换为 Uni UI，可在 `pages.json` 配置 `easycom` 引入 `@dcloudio/uni-ui`，把按钮、输入框、弹窗换成 `u-button / u-input / u-popup`。

* **云同步**：`memoStore.js` 已把数据访问收敛到独立模块，后续可在该层替换为云开发或后端接口，页面无需改动。

* **历史记录持久化**：当前历史仅存内存（上限 50 条），重启清空；后续可在 `equals()` 时写入 `uni.storage`。

* **二十四节气 / 法定调休**：节气需天文算法，法定放假安排需联网公告，本轮未做，可作为后续扩展。