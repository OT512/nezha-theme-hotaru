# REQUIREMENTS.md —— nezha-theme-hotaru 需求台账

> 依 `ServerDocs/PROJECT_RULES.md` 需求台账律：一行一条；**追加式，已录条目禁改写禁删除**；变更/否决=追加新行并注明「变更自第 N 条」。
> 建档：2026-12-31。

| 编号 | 日期 | 来源 | 需求一句话 | 状态 |
|---|---|---|---|---|
| V-001 | 2026-12-31 | owner（zcode 会话） | owner 问「Hotaru 没有安装吗」→ Hotaru 与 DayNight 同为哪吒 v0 经典用户主题（嵌于 `midoks/nezha` 的 `resource/static/theme-hotaru`），DayNight 移植时已挂「同法可随时移植」账 → 同法移植 Hotaru 并以子路径 `/hotaru/` 与 DayNight 并存（/ = DayNight，/hotaru/ = Hotaru） | 完成（v0.1.0 发布并上线 GZ nginx 子路径） |
| V-002 | 2026-12-31 | owner（zcode 会话） | 随 DayNight V-003 标准化：仓转公开 + 面板前端管理标准安装（/hotaru/ nginx 子路径预览视图撤除，面板激活即用） | 完成 |
| V-003 | 2026-12-31 | owner（zcode 会话） | 面板 v2.13.0 安装自定义模板触发内置模板解析 bug（同 DayNight V-004）→ 本主题从面板撤下，仓公开保留作存档（上游修复后可重装） | 完成 |
