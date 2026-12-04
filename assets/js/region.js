/* 地区频道列表：只展示频道名称与分类，不含播放地址 */
(function () {
  "use strict";

  var el = {
    badge: document.getElementById("tsBadge"),
    region: document.getElementById("tsRegion"),
    meta: document.getElementById("tsMeta"),
    chips: document.getElementById("regionChips"),
    regionSub: document.getElementById("regionSub"),
    list: document.getElementById("list"),
    addrSub: document.getElementById("addrSub"),
    updAt: document.getElementById("updAt"),
  };

  var state = { pub: null, regions: [], regionKey: "", channels: [] };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function regionByKey(key) {
    for (var i = 0; i < state.regions.length; i++) {
      if (state.regions[i].key === key) return state.regions[i];
    }
    return null;
  }

  function renderChips() {
    el.chips.innerHTML = state.regions
      .map(function (r) {
        var active = r.key === state.regionKey;
        return (
          '<button class="chip' + (active ? " active" : "") + '" data-r="' + esc(r.key) + '">' +
          esc(r.name) +
          '<span class="n">' + (r.channels || 0) + "</span></button>"
        );
      })
      .join("");
    el.regionSub.textContent = "全部 " + state.regions.length + " 个地区，仅展示频道信息";
  }

  function renderList() {
    if (!state.channels.length) {
      el.list.innerHTML = '<div class="empty" style="grid-column:1/-1"><h3>暂无频道</h3><p>该地区暂无频道信息</p></div>';
      return;
    }
    el.list.innerHTML = state.channels
      .map(function (c) {
        return (
          '<div class="ch-item" data-key="' + esc(c.key) + '">' +
          '<span class="ch-nm">' + esc(c.display) + "</span>" +
          "</div>"
        );
      })
      .join("");
  }

  function applyRegion(key) {
    var r = regionByKey(key);
    if (!r) return;
    state.regionKey = key;
    state.channels = (state.pub.channels || [])
      .filter(function (c) { return c.regions && c.regions[key]; })
      .sort(function (a, b) { return String(a.display).localeCompare(String(b.display), "zh-CN"); });

    el.badge.textContent = r.isp || "地区";
    el.region.textContent = r.name;
    el.meta.innerHTML = "<span>" + state.channels.length + " 个频道</span><span>仅展示频道名称</span>";
    el.addrSub.textContent = r.name + " · 共 " + state.channels.length + " 个频道";
    renderChips();
    renderList();

    var url = new URL(location.href);
    url.searchParams.set("r", key);
    history.replaceState(null, "", url);
  }

  el.chips.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-r]");
    if (btn) applyRegion(btn.dataset.r);
  });

  fetch("data/public/channels.json", { cache: "no-cache" })
    .then(function (r) {
      if (!r.ok) throw new Error("channels.json HTTP " + r.status);
      return r.json();
    })
    .then(function (pub) {
      state.pub = pub;
      state.regions = (pub.regions || []).slice().sort(function (a, b) {
        return (b.channels || 0) - (a.channels || 0);
      });
      if (el.updAt) el.updAt.textContent = pub.generated_at || "—";
      if (!state.regions.length) throw new Error("地区数据为空");
      var want = new URLSearchParams(location.search).get("r");
      applyRegion(regionByKey(want) ? want : state.regions[0].key);
    })
    .catch(function (err) {
      el.list.innerHTML = '<div class="empty" style="grid-column:1/-1"><h3>数据加载失败</h3><p>' + esc(err.message) + "</p></div>";
    });
})();
