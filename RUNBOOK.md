# RUNBOOK —— nezha-theme-hotaru

## 部署方式

- 本仓为**私仓**，面板 install API 不适用（匿名 GitHub 下载 404）。
- 实际部署=**GZ nginx 子路径直供**：`/var/www/hotaru-dist/` + vhost `nezha-dashboard` 的 `location ^~ /hotaru/ { alias /var/www/hotaru-dist/; index index.html; }`——访问地址 `https://stat.gethost.online/hotaru/`。
- 更新流程：本地改 `dist/` → rsync 上 GZ `~/hotaru-dist-upload/` → GZ root `cp -a` 到 `/var/www/hotaru-dist/` → 刷新即生效（纯静态）。
- 回滚：删 vhost 的 `/hotaru/` location 段 → `nginx -t` → reload。

## 日常操作

| 场景 | 操作 |
|---|---|
| 改样式/逻辑 | 改 `dist/` → rsync 上 GZ → 刷新生效 |
| 本地预览 | 静态服务指向 `dist/`，开 `?mock=1` |
| 访问 | `https://stat.gethost.online/hotaru/`（与 `/` 的 DayNight 并存互不影响） |

## 已知边界

- 强制登录开启时游客态显示登录引导横幅（面板 `force_auth` 决定）。
- 位置列=面板 geoip 国家码（为空的机器显示 "-"，等 agent IP 上报补全）。
- 纯静态无构建；面板升级/重启不影响本主题（nginx 静态直供解耦）。
