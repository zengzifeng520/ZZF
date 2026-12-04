/* 首页：地区频道信息总览（仅展示频道数量，不含播放地址） */
(function () {
  "use strict";

  var el = {
    grid: document.getElementById("regionGrid"),
    hsRegions: document.getElementById("hsRegions"),
    hsChannels: document.getElementById("hsChannels"),
    updAt: document.getElementById("updAt"),
  };

  var state = { regions: [] };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function card(r) {
    return (
      '<a class="region-card" href="region.html?r=' +
      encodeURIComponent(r.key) +
      '">' +
      '<div class="rc-head"><span class="rc-name">' +
      esc(r.name) +
      "</span>" +
      (r.isp ? '<span class="rc-isp">' + esc(r.isp) + "</span>" : "") +
      "</div>" +
      '<div class="rc-nums"><b>' +
      (r.channels || 0) +
      "</b> 个频道</div>" +
      '<div class="rc-foot"><span>频道信息</span>' +
      '<span class="rc-go">查看频道 →</span></div>' +
      "</a>"
    );
  }

  function render(pub) {
    state.regions = (pub.regions || []).slice().sort(function (a, b) {
      return (b.channels || 0) - (a.channels || 0);
    });

    var total = (pub.stats && pub.stats.channels) || state.regions.reduce(function (n, r) {
      return n + (r.channels || 0);
    }, 0);

    if (el.hsRegions) el.hsRegions.textContent = state.regions.length;
    if (el.hsChannels) el.hsChannels.textContent = total;
    if (el.updAt) el.updAt.textContent = pub.generated_at || "—";

    if (!state.regions.length) {
      el.grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><h3>暂无频道数据</h3><p>数据正在更新，稍后再试</p></div>';
      return;
    }
    el.grid.innerHTML = state.regions.map(card).join("");
  }

  fetch("data/public/channels.json", { cache: "no-cache" })
    .then(function (r) {
      if (!r.ok) throw new Error("channels.json HTTP " + r.status);
      return r.json();
    })
    .then(render)
    .catch(function (err) {
      el.grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><h3>数据加载失败</h3><p>' + esc(err.message) + "</p></div>";
    });
})();
