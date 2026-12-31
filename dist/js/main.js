/* Hotaru — 哪吒监控 v0 经典主题的 v2 移植版（无构建、原生 JS）
 * 【自开发修改·2026-12-31·移植自 midoks/nezha resource/static/theme-hotaru（v0.15.2 时代）：
 *   v0 主题只有 css（表格风 Bootstrap 基础 + 动漫背景 + body.dark 暗色），数据由 v0 面板服务端渲染；
 *   本文件按 v2 数据结构重写全部数据逻辑：REST /api/v1/setting + /api/v1/profile，
 *   WS /api/v1/ws/server；新增 localStorage 暗色记忆与 mock 预览模式。】 */
(function () {
  "use strict";

  var rowsEl = document.getElementById("server-rows");
  var MOCK = new URLSearchParams(location.search).has("mock");

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function GiB(bytes) {
    var b = Number(bytes) || 0, units = ["B", "KiB", "MiB", "GiB", "TiB"], i = 0;
    while (b >= 1024 && i < units.length - 1) { b /= 1024; i++; }
    return (i === 0 ? b : b.toFixed(b >= 100 ? 1 : 2)) + " " + units[i];
  }
  function uptime(seconds) {
    var s = Number(seconds) || 0, d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    if (d > 0) return d + " 天 " + h + " 小时";
    if (h > 0) return h + " 小时 " + m + " 分";
    return m + " 分钟";
  }
  function speed(bytes) { return bytes ? GiB(bytes) + "/s" : "-"; }
  function statusHtml(online) {
    return online
      ? '<span class="text-success">● 在线</span>'
      : '<span class="text-danger">● 离线</span>';
  }

  /* 表格行渲染（对齐 v0 darkmode.css 的 tr.odd/tr.even 约定） */
  function row(it, idx, nowMs) {
    var h = it.host || {}, st = it.state || {};
    var online = it.last_active ? (nowMs - Date.parse(it.last_active)) < 120000 : Number(st.uptime) > 0;
    var flag = (it.country_code || h.country_code || (it.geoip && it.geoip.country_code) || "").toUpperCase();
    var sysName = [h.platform, h.platform_version].filter(Boolean).join(" ") || "-";
    var cls = idx % 2 === 0 ? "even" : "odd";
    if (!online) cls += " is-offline";
    return '<tr class="' + cls + '">' +
      '<td><b>' + esc(it.name) + "</b></td>" +
      "<td>" + statusHtml(online) + "</td>" +
      "<td>" + esc(flag || "-") + "</td>" +
      "<td>" + esc(sysName) + "</td>" +
      "<td>" + (Number(st.cpu) || 0).toFixed(1) + "%</td>" +
      "<td>" + GiB(st.mem_used) + " / " + GiB(h.mem_total) + "</td>" +
      "<td>" + GiB(st.disk_used) + " / " + GiB(h.disk_total) + "</td>" +
      "<td>" + GiB(st.swap_used) + " / " + GiB(h.swap_total) + "</td>" +
      "<td>" + speed(st.net_in_speed) + "</td>" +
      "<td>" + speed(st.net_out_speed) + "</td>" +
      "<td>" + GiB(st.net_in_transfer) + "</td>" +
      "<td>" + GiB(st.net_out_transfer) + "</td>" +
      "<td>" + (st.uptime ? uptime(st.uptime) : "-") + "</td>" +
      "</tr>";
  }

  function renderAll(payload) {
    var servers = Array.isArray(payload.servers) ? payload.servers : [];
    var nowMs = payload.now ? payload.now : Date.now();
    if (nowMs < 1e12) nowMs *= 1000;
    servers.sort(function (a, b) { return (a.display_index || 0) - (b.display_index || 0) || a.id - b.id; });
    document.getElementById("servers").hidden = servers.length === 0;
    rowsEl.innerHTML = servers.map(function (s, i) { return row(s, i, nowMs); }).join("") ||
      '<tr><td colspan="13">暂无数据</td></tr>';
    document.getElementById("footer-count").textContent =
      "在线 " + (payload.online != null ? payload.online : servers.length) + " / 共 " + servers.length + " 台 · " +
      new Date(nowMs).toLocaleTimeString("zh-CN");
  }

  /* ---------- 暗色切换（v0 hotaru = body.dark class）+ localStorage 记忆 ---------- */
  function setDark(on, persist) {
    document.body.classList.toggle("dark", !!on);
    var btn = document.getElementById("dark-toggle");
    if (btn) btn.textContent = on ? "☀ 亮色" : "☾ 暗色";
    if (persist !== false) localStorage.setItem("hotaru:dark", on ? "1" : "0");
  }
  var dt = document.getElementById("dark-toggle");
  dt.addEventListener("click", function () {
    setDark(!document.body.classList.contains("dark"));
  });
  var saved = localStorage.getItem("hotaru:dark");
  if (saved != null) setDark(saved === "1", false);
  else if (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches) setDark(true, false);

  /* ---------- 数据接入 ---------- */
  function guestMode() {
    document.getElementById("servers").hidden = true;
    document.getElementById("login-required").hidden = false;
  }
  function startLive() {
    var proto = location.protocol === "https:" ? "wss://" : "ws://";
    var ws = new WebSocket(proto + location.host + "/api/v1/ws/server");
    ws.onmessage = function (ev) {
      try {
        var payload = JSON.parse(ev.data);
        if (payload && payload.servers) renderAll(payload);
      } catch (e) { /* 非 JSON 帧忽略 */ }
    };
    ws.onclose = function () {
      setTimeout(startLive, Math.min((startLive._delay = (startLive._delay || 1000) * 2), 30000));
    };
    ws.onopen = function () { startLive._delay = 1000; };
  }
  function boot() {
    fetch("/api/v1/setting").then(function (r) { return r.json(); }).then(function (js) {
      var c = js && js.data && js.data.config;
      if (c && c.site_name) {
        document.getElementById("site-name").textContent = c.site_name;
        document.title = c.site_name;
      }
    }).catch(function () {});
    fetch("/api/v1/profile").then(function (r) { return r.json(); }).then(function (js) {
      if (js && js.error) { guestMode(); return; }
      startLive();
    }).catch(function () { guestMode(); });
  }

  /* ---------- mock 预览：?mock=1 ---------- */
  function mockBoot() {
    var now = Date.now(), iso = new Date(now - 3000).toISOString();
    var mk = function (name, cc, cpu, mem, mt, dk, dt, up, plat, ver) {
      return {
        id: 1, name: name, country_code: cc, last_active: iso, display_index: 0,
        host: { platform: plat, platform_version: ver, mem_total: mt, disk_total: dt, swap_total: 2147483648,
                arch: "x86_64", cpu: ["8 Virtual Core"] },
        state: { cpu: cpu, mem_used: mem, swap_used: 1073741824, disk_used: dk,
                 net_in_transfer: 21474836480, net_out_transfer: 26843545600,
                 net_in_speed: 48560, net_out_speed: 8270, uptime: up }
      };
    };
    renderAll({
      now: now, online: 3,
      servers: [
        mk("gz-lighthouse", "CN", 2.2, 2860000000, 4190000000, 10200000000, 74800000000, 7460000, "ubuntu", "24.04"),
        mk("ai-lan1.11", "CN", 9.9, 9300000000, 20400000000, 93000000000, 134000000000, 1560000, "ubuntu", "26.04"),
        mk("tencentyun-vps", "JP", 34.6, 700000000, 2060000000, 29000000000, 52700000000, 22700000, "ubuntu", "24.04"),
        mk("off-line-demo", "US", 0, 1000000000, 2000000000, 5000000000, 40000000000, 86400, "debian", "12")
      ]
    });
    /* 第 4 行置离线 */
    var rows = rowsEl.querySelectorAll("tr");
    if (rows[3]) rows[3].innerHTML = rows[3].innerHTML
      .replace("● 在线", "● 离线");
    document.getElementById("footer-count").textContent = "在线 3 / 共 4 台（mock 预览）";
  }

  if (MOCK) mockBoot(); else boot();
})();
