# nezha-theme-hotaru — 哪吒监控 v2 用户主题：Hotaru（v0 经典主题移植）

> **是什么**：把哪吒 v0.15.2 时代的经典用户主题 **Hotaru**（原版嵌于 `midoks/nezha` 的 `resource/static/theme-hotaru/`：Bootstrap 式表格布局 + 动漫背景 + `body.dark` 暗色）移植到哪吒监控 **v2.x** 模板系统：实时表格服务器列表（13 列全指标）、暗/亮切换、动漫背景装饰。
> **来源**：v0 原版三份 css（core/main/darkmode）+ 装饰图完整保存在 `v0-theme-origin/theme-hotaru/`（移植蓝本）；v2 版按 v2 数据结构重写全部数据逻辑，无构建依赖（纯静态 HTML/CSS/JS）。
> **运行环境**：哪吒监控 v2.5.0+（现役面板=v2.13.0，`https://stat.gethost.online`）。
> **建立**：2026-12-31（owner 追问「Hotaru 没有安装吗」→ 与 DayNight 同法移植）。

## 目录结构与部署

- `dist/`：发布产物（index.html + css/{core,main,darkmode,additions}.css + js/main.js + img/ 背景装饰）。
- **部署=GZ nginx 子路径直供**：`https://stat.gethost.online/hotaru/`（`location ^~ /hotaru/ { alias /var/www/hotaru-dist/; }`）；主路径 `/` 仍是 DayNight 主题——**两套主题并存可同时访问**。
- 更新流程与回滚见 RUNBOOK。

## 与 DayNight 移植版的关系

- 同一移植管线（同一套 v2 数据逻辑源），差异只在呈现层：Hotaru=表格 + `body.dark` class 切换 + 动漫背景；DayNight=卡片九宫格 + `body[data-theme]`。
- 数据字段、游客登录引导、mock 预览（`?mock=1`）、断线重连、localStorage 记忆全部一致。

## 移植边界

- v0 的 Hotaru 是面板服务端渲染的表格页；v2 版为浏览器端拉数，DOM 按 v0 css 选择器约定（`.table.table-striped`、`tr.odd/even`、`.text-success/.text-danger`）重建，非逐像素复刻。
- 无 Font Awesome 依赖；无构建链。
