/* Hotaru — 哪吒监控 v0 经典主题的 v2 移植版（DOM 逐节点复刻）
 * 【自开发修改·2026-12-31·v0.2.0 重写：渲染 DOM 按 v0 home.html 逐节点复刻
 *   （hotaru-cover 标题 / table.table-striped 11 列 / page-section 面板区 / sun·moon 侧栏），
 *   数据层=v2 WS → v0 数据形状映射器；行为逐行移植=formatPercent 三档配色
 *   （<51 #0a94f2 / <81 orange / ≥81 crimson，内联 width+背景色）、mergeUsage 三项均权、
 *   secondToDate、readableBytes、troggleDarkMode 自动（17 点-4 点）、live 判定（10s）、
 *   WS 3s 重连、suiAlert 断连提示（SweetAlert2 替代）】 */
(function () {
  "use strict";

  var rowsEl = document.getElementById("server-rows");
  var panelsEl = document.getElementById("server-panels");
  var MOCK = new URLSearchParams(location.search).has("mock");

  /* ---------- v0 格式化函数（逐行移植自 v0 home.html Vue methods） ---------- */
  function readableBytes(bytes) {
    if (!bytes) return "0B";
    var i = Math.floor(Math.log(bytes) / Math.log(1024)),
      sizes = ["B", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
    return parseFloat((bytes / Math.pow(1024, i)).toFixed(2)) + sizes[i];
  }
  function formatByteSize(bs) {
    var x = readableBytes(bs);
    return x !== "NaN undefined" ? x : "0B";
  }
  function secondToDate(s) {
    var d = Math.floor(s / 3600 / 24);
    if (d > 0) return d + " 天";
    var h = Math.floor((s / 3600) % 24), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
    return h + ":" + ("0" + m).slice(-2) + ":" + ("0" + sec).slice(-2);
  }
  function mergeUsage(state, host) {
    if (!state) return 0;
    if (!host) return state.CPU;
    return state.CPU + (state.MemUsed / host.MemTotal * 100) + (state.DiskUsed / host.DiskTotal * 100);
  }
  var percentCache = {};
  function formatPercent(live, used, total) {
    var percent = live ? parseInt((used / total) * 100) || 0 : -1;
    if (!percentCache[percent]) {
      var cls = { ui: true, progress: true };
      var style = {
        "transition-duration": "300ms",
        "min-width": "unset",
        width: percent + "% !important"
      };
      if (percent < 0) {
        style["background-color"] = "slategray";
        cls.offline = true;
      } else if (percent < 51) {
        style["background-color"] = "#0a94f2";
        cls.fine = true;
      } else if (percent < 81) {
        style["background-color"] = "orange";
        cls.warning = true;
      } else {
        style["background-color"] = "crimson";
        cls.error = true;
      }
      var parts = [];
      for (var k in cls) parts.push(k);
      percentCache[percent] = {
        classStr: parts.join(" "),
        styleStr: Object.keys(style).map(function (k2) { return k2 + ":" + style[k2]; }).join(";"),
        percent: percent
      };
    }
    return percentCache[percent];
  }

  /* ---------- v2 → v0 数据形状映射 ---------- */
  function toV0(payload) {
    var nowMs = payload.now ? payload.now : Date.now();
    if (nowMs < 1e12) nowMs *= 1000;
    var servers = (payload.servers || []).map(function (s) {
      var live = s.last_active ? (nowMs - Date.parse(s.last_active)) <= 10000 : false;
      return {
        ID: s.id,
        Name: s.name,
        live: live,
        Host: {
          Platform: (s.host && s.host.platform) || "-",
          CountryCode: (s.country_code || (s.geoip && s.geoip.country_code) || (s.host && s.host.country_code) || "").toUpperCase()
        },
        State: s.state ? {
          CPU: s.state.cpu || 0,
          MemUsed: s.state.mem_used || 0,
          SwapUsed: s.state.swap_used || 0,
          DiskUsed: s.state.disk_used || 0,
          NetInTransfer: s.state.net_in_transfer || 0,
          NetInSpeed: s.state.net_in_speed || 0,
          NetOutTransfer: s.state.net_out_transfer || 0,
          NetOutSpeed: s.state.net_out_speed || 0,
          Uptime: s.state.uptime || 0
        } : null
      };
    });
    servers.sort(function (a, b) { return a.ID - b.ID; });
    return { now: nowMs, servers: servers, online: payload.online };
  }

  /* ---------- 渲染（逐节点复刻 v0 home.html） ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function stateTd(server) {
    return '<td><div class="progress"><div class="state-' + (server.live ? "online" : "offline") +
      '"><small>' + (server.live ? "Running" : "Offline") + "</small></div></div></td>";
  }
  function pctTd(live, used, total) {
    var fp = formatPercent(live, used, total);
    return '<td><div class="' + fp.classStr + '"><div class="bar" style="' + fp.styleStr +
      '"><small>' + fp.percent + "%</small></div></div></td>";
  }
  function row(server, idx) {
    var h = server.Host;
    var cells = [
      stateTd(server),
      "<td><b>" + esc(server.Name) + "</b></td>",
      "<td>" + esc(h.Platform) + "</td>",
      "<td>" + esc(h.CountryCode || "-") + "</td>",
      "<td>" + (server.State ? secondToDate(server.State.Uptime) : "-") + "</td>",
      "<td>" + (server.State ? readableBytes(server.State.NetInSpeed) + "/s|" + readableBytes(server.State.NetOutSpeed) + "/s" : "-") + "</td>",
      "<td>" + (server.State ? readableBytes(server.State.NetInTransfer) + "|" + readableBytes(server.State.NetOutTransfer) : "-") + "</td>",
      pctTd(server.live, server.State ? server.State.CPU : 0, 100),
      pctTd(server.live, server.State ? server.State.MemUsed : 0, h.MemTotal),
      pctTd(server.live, server.State ? server.State.DiskUsed : 0, h.DiskTotal)
    ];
    return '<tr id="' + esc(server.ID) + '">' + cells.join("") + "</tr>";
  }
  function panel(server) {
    var h = server.Host;
    var cc = h.CountryCode || "";
    var fp = formatPercent(server.live, mergeUsage(server.State, h), 100);
    var netInfo = server.State
      ? formatByteSize(server.State.NetInSpeed) + "/s|" + formatByteSize(server.State.NetOutSpeed) + "/s"
      : "-";
    return '<div class="col-lg-4 col-md-4 col-sm-4"><div class="panel panel-block panel-block-sm panel-location">' +
      '<div class="location-header"><h3 class="h4">' +
      (cc ? '<img src="img/clients/' + esc(cc) + '.png" onerror="this.style.display=\'none\'">&nbsp;' : "") +
      esc(server.Name) + "</h3>" +
      '<i class="text-success" style="font-style:normal">✔</i></div>' +
      '<div class="location-progress"><div class="' + fp.classStr + '"><div class="bar" style="' + fp.styleStr + '"></div></div></div>' +
      '<ul class="location-info list-styled"><li><span class="list-label">网速:</span> ' + netInfo + "</li></ul>" +
      "</div></div>";
  }

  function renderAll(payload) {
    var data = toV0(payload);
    document.getElementById("servers").hidden = data.servers.length === 0;
    rowsEl.innerHTML = data.servers.map(function (s, i) { return row(s, i); }).join("");
    panelsEl.innerHTML = data.servers.map(panel).join("");
    document.getElementById("footer-count").textContent =
      "在线 " + (data.online != null ? data.online : data.servers.length) + " / 共 " + data.servers.length + " 台 · " +
      new Date(data.now).toLocaleTimeString("zh-CN");
  }

  /* ---------- 暗色切换（troggleDarkMode 移植 + sun/moon + localStorage 记忆） ---------- */
  function setDark(on, persist) {
    document.body.classList.toggle("dark", !!on);
    var btn = document.getElementById("dark-toggle");
    if (btn) btn.textContent = on ? "☀ 亮色" : "☾ 暗色";
    if (persist !== false) localStorage.setItem("hotaru:dark", on ? "1" : "0");
  }
  document.getElementById("sun").addEventListener("click", function () { setDark(false); });
  document.getElementById("moon").addEventListener("click", function () { setDark(true); });
  var dt = document.getElementById("dark-toggle");
  if (dt) dt.addEventListener("click", function () { setDark(!document.body.classList.contains("dark")); });
  /* troggleDarkMode（v0：17 点-4 点暗色）+ 记忆优先 */
  (function () {
    var saved = localStorage.getItem("hotaru:dark");
    if (saved != null) setDark(saved === "1", false);
    else {
      var hour = new Date().getHours();
      if (hour > 17 || hour < 4) setDark(true, false);
    }
  })();

  /* ---------- 数据接入（v0 connect() 移植：WS 路径换 v2、断连提示 SweetAlert2 替代 suiAlert） ---------- */
  var canShowError = true;
  function connect() {
    var wsProtocol = location.protocol === "https:" ? "wss" : "ws";
    var ws = new WebSocket(wsProtocol + "://" + window.location.host + "/api/v1/ws/server");
    ws.onmessage = function (ev) {
      try { renderAll(JSON.parse(ev.data)); } catch (e) { /* 非 JSON 忽略 */ }
    };
    ws.onclose = function () {
      if (canShowError) {
        canShowError = false;
        if (window.Swal) {
          Swal.fire({
            position: "top", icon: "warning",
            title: "实时通道已断开",
            text: "无法获取最新监控数据",
            showConfirmButton: false, timer: 2000
          });
        }
      }
      setTimeout(connect, 3000);
    };
    ws.onerror = function () { ws.close(); };
  }
  function guestMode() {
    document.getElementById("servers").hidden = true;
    panelsEl.hidden = true;
    document.getElementById("login-required").hidden = false;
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
      connect();
    }).catch(function () { guestMode(); });
  }

  /* ---------- mock 预览：?mock=1 ---------- */
  function mockBoot() {
    var now = Date.now();
    var mk = function (id, name, cc, live, cpu, mem, mt, dk, dt, up, plat, ver) {
      var last = live ? new Date(now - 3000).toISOString() : new Date(now - 60000).toISOString();
      return {
        id: id, name: name, last_active: last, display_index: 0, country_code: cc,
        host: { platform: plat, platform_version: ver, mem_total: mt, disk_total: dt, swap_total: 2147483648 },
        state: { cpu: cpu, mem_used: mem, swap_used: 1073741824, disk_used: dk,
                 net_in_transfer: 21474836480, net_in_speed: 48560,
                 net_out_transfer: 26843545600, net_out_speed: 8270, uptime: up }
      };
    };
    renderAll({
      now: Math.floor(now / 1000), online: 3,
      servers: [
        mk(1, "gz-lighthouse", "cn", true, 2.2, 2860000000, 4190000000, 10200000000, 74800000000, 7460000, "ubuntu", "24.04"),
        mk(2, "ai-lan1.11", "cn", true, 9.9, 9300000000, 20400000000, 93000000000, 134000000000, 1560000, "ubuntu", "26.04"),
        mk(3, "tencentyun-vps", "jp", true, 34.6, 700000000, 2060000000, 29000000000, 52700000000, 22700000, "ubuntu", "24.04"),
        mk(4, "off-line-demo", "us", false, 0, 1000000000, 2000000000, 5000000000, 40000000000, 86400, "debian", "12")
      ]
    });
  }

  if (MOCK) mockBoot(); else boot();
})();
