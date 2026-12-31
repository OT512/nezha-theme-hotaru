# SELF-DEV —— nezha-theme-hotaru 自研能力清单

> **这是什么**：本项目自研能力的登记表（~/.zcode/AGENTS.md「自研清单登记律」）。建账 2026-12-31。
> **词表闸**：未设（文档纪律类）——挂账=依赖登记纪律与走查核对。

## 一、主题本体

### 1. Hotaru v2 移植版（`dist/` 全套）【2026-12-31 引入】

- **名称**：Hotaru——哪吒 v0 经典用户主题的 v2 移植版（表格风 + 动漫背景 + `body.dark` 暗色）。
- **位置**：本仓 `dist/`（index.html + css/{core,main,darkmode,additions}.css + js/main.js + img/ 背景装饰）；发布形态=GitHub Release `dist.zip`（zip 内顶层 `dist/` 目录）。
- **作用**：表格版实时服务器列表（13 列：名称/状态/位置/系统/CPU/内存/硬盘/交换/实时与累计网速/在线时长），暗色切换（`body.dark`，localStorage 记忆+跟随系统首选项），动漫背景装饰（bg/tenshi 图，v0 原版素材），游客登录引导横幅（配 force_auth），mock 预览（`?mock=1`）。
- **使用与验证**：①本地预览：静态服务指向 `dist/`，开 `?mock=1`；②真机：`https://stat.gethost.online/hotaru/`（GZ nginx `location ^~ /hotaru/` alias `/var/www/hotaru-dist/`）；③验证=表格七台实时数据、暗/亮切换生效并刷新保持、离线行置灰。
- **影响面**：仅前台呈现层的子路径视图；`/` 主路径仍是 DayNight 主题；不动面板后端/agent/数据；回滚=删 nginx 的 `/hotaru/` location 一段。
- **坑**：①DOM 约定=DayNight 同款（`.info-body` 系列在 core.css 也存在但页面用表格），数据逻辑与 DayNight 移植版同源，仅渲染函数不同；②`darkmode.css` 的暗色规则明确引用 `tr.odd`/`tr.even`/`tr.expandRow`——行 class 必须交替带 odd/even；③部署是**子路径**：页面资源必须相对路径引用（本项目已如此），不要改成 `/` 开头的绝对路径。
- **来源**：owner 2026-12-31 追问「Hotaru 没有安装吗」（REQUIREMENTS V-001）；蓝本=`midoks/nezha` `resource/static/theme-hotaru`（v0.15.2，2023-06）；移植管线与 DayNight 移植版同源（apps/nezha-theme-daynight SELF-DEV）。
