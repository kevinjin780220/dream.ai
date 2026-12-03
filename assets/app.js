/* 追梦AI 官网 · 前端逻辑：活动场次渲染 + 预约报名入云端 */
(function () {
  'use strict';

  var cfg = window.PUBLIC_CONFIG;
  var cloud = null;
  var sdkReady = false;
  var eventsCache = [];

  function $(sel) { return document.querySelector(sel); }
  function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  try {
    if (!window.WorkBuddyCloud || !window.WorkBuddyCloud.createWorkBuddyCloud) {
      throw new Error('云服务组件未加载');
    }
    cloud = window.WorkBuddyCloud.createWorkBuddyCloud({
      endpoint: cfg.endpoint,
      oauthRelayBaseUrl: cfg.oauthRelayBaseUrl,
      publishableKey: cfg.publishableKey
    });
    sdkReady = true;
  } catch (e) {
    sdkReady = false;
    console.warn('[追梦AI] 云服务初始化失败：', e && e.message ? e.message : 'unknown');
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clean(obj) {
    var out = {};
    Object.keys(obj).forEach(function (k) {
      var v = obj[k];
      if (v === undefined || v === null || v === '') return;
      out[k] = v;
    });
    return out;
  }
  function fmtDate(d) {
    if (!d) return '时间待定';
    var parts = String(d).slice(0, 10).split('-');
    if (parts.length !== 3) return String(d);
    return parts[0] + ' 年 ' + Number(parts[1]) + ' 月 ' + Number(parts[2]) + ' 日';
  }
  function showMsg(box, text, type) {
    box.className = 'msg show ' + type;
    box.textContent = text;
  }

  /* ---------- 活动场次 ---------- */
  async function loadEvents() {
    var holder = $('#eventsGrid');
    if (!holder) return;
    if (!sdkReady) {
      holder.innerHTML = '<div class="ev-empty">活动场次加载中，若长时间未显示请刷新页面重试。</div>';
      return;
    }
    var evRes = await cloud.database.from('events').select('*').eq('status', 'open').order('event_date', { ascending: true });
    if (evRes.error) {
      holder.innerHTML = '<div class="ev-empty">活动场次暂未开放，欢迎先提交预约意向，我们会第一时间通知您。</div>';
      return;
    }
    var seatsRes = await cloud.database.from('event_seats').select('*');
    var seatMap = {};
    if (!seatsRes.error && Array.isArray(seatsRes.data)) {
      seatsRes.data.forEach(function (r) { seatMap[r.id] = r; });
    }
    eventsCache = evRes.data || [];
    renderEvents(holder, seatMap);
    fillEventSelect(eventsCache, seatMap);
  }

  function renderEvents(holder, seatMap) {
    if (!eventsCache.length) {
      holder.innerHTML = '<div class="ev-empty">近期场次正在排期中，欢迎先提交报名意向，我们会第一时间通知您。</div>';
      return;
    }
    holder.innerHTML = eventsCache.map(function (e) {
      var s = seatMap[e.id] || { capacity: e.capacity, taken: 0 };
      var left = Math.max(0, (s.capacity || e.capacity) - (s.taken || 0));
      var full = left <= 0;
      return '<div class="ev">' +
        '<div class="date">' + esc(fmtDate(e.event_date)) + ' · ' + esc(e.time_text || '') + '</div>' +
        '<h3>' + esc(e.title) + '</h3>' +
        '<div class="sum">' + esc(e.summary || '') + '</div>' +
        '<div class="line">' +
          '<span>' + esc(e.format || '') + (e.location ? ' · ' + esc(e.location) : '') + '</span>' +
          '<span class="seats' + (full ? ' full' : '') + '">' + (full ? '名额已满' : '剩余 ' + left + ' 席') + '</span>' +
        '</div>' +
        '<div class="line" style="border-top:none;padding-top:12px;justify-content:flex-end">' +
          '<button class="go" data-event="' + e.id + '"' + (full ? ' disabled' : '') + '>' + (full ? '已报满' : '立即报名') + '</button>' +
        '</div>' +
      '</div>';
    }).join('');
    $all('#eventsGrid .go').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab('event');
        var sel = $('#eventSelect');
        if (sel) sel.value = btn.getAttribute('data-event');
        document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function fillEventSelect(list, seatMap) {
    var sel = $('#eventSelect');
    if (!sel) return;
    var opts = '<option value="">请选择活动场次</option>';
    list.forEach(function (e) {
      var s = seatMap[e.id] || { capacity: e.capacity, taken: 0 };
      var left = Math.max(0, (s.capacity || e.capacity) - (s.taken || 0));
      opts += '<option value="' + e.id + '"' + (left <= 0 ? ' disabled' : '') + '>' +
        esc(e.title) + '（' + esc(fmtDate(e.event_date)) + (left <= 0 ? ' · 已满' : ' · 余 ' + left + ' 席') + '）</option>';
    });
    sel.innerHTML = opts;
  }

  /* ---------- 合作伙伴（数据源：assets/partners.js） ---------- */
  function safeUrl(u) {
    try {
      var parsed = new URL(String(u), window.location.href);
      return /^https?:$/.test(parsed.protocol) ? parsed.href : '#';
    } catch (e) { return '#'; }
  }

  function renderPartners() {
    var holder = $('#partnersGrid');
    if (!holder) return;
    var list = (window.PARTNERS || []).filter(function (p) {
      return p && p.status !== 'hidden' && p.name && p.url;
    }).sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
    if (!list.length) {
      holder.innerHTML = '<div class="ev-empty">更多合作伙伴持续接入中，敬请期待。</div>';
      return;
    }
    holder.innerHTML = list.map(function (p) {
      var logo = p.logo
        ? '<img src="' + esc(p.logo) + '" alt="' + esc(p.name) + ' LOGO" loading="lazy">'
        : '<span class="p-logo-fallback">' + esc(String(p.name).slice(0, 1)) + '</span>';
      return '<a class="partner" href="' + esc(safeUrl(p.url)) + '" target="_blank" rel="noopener noreferrer" aria-label="访问 ' + esc(p.name) + ' 官网">' +
        logo +
        '<span class="pinfo"><span class="pname">' + esc(p.name) + '</span>' +
        (p.description ? '<span class="pdesc">' + esc(p.description) + '</span>' : '') + '</span>' +
        '<span class="parrow" aria-hidden="true">↗</span></a>';
    }).join('');
  }

  /* ---------- 表单 ---------- */
  function switchTab(which) {
    $all('.tab').forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-tab') === which); });
    $all('.pane').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-pane') === which); });
    // 切换时清理消息
    $all('.msg').forEach(function (m) { m.className = 'msg'; m.textContent = ''; });
  }
  $all('.tab').forEach(function (t) {
    t.addEventListener('click', function () { switchTab(t.getAttribute('data-tab')); });
  });
  $all('[data-gotab]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      switchTab(a.getAttribute('data-gotab'));
      document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  function validatePhone(v) { return /^1\d{10}$/.test(String(v || '').trim()); }

  function rateLimited() {
    try {
      var key = 'dreamai_submit_times';
      var now = Date.now();
      var arr = JSON.parse(localStorage.getItem(key) || '[]').filter(function (t) { return now - t < 600000; });
      if (arr.length >= 3) return true;
      arr.push(now);
      localStorage.setItem(key, JSON.stringify(arr));
      return false;
    } catch (e) { return false; }
  }

  function collect(form, kind) {
    var fd = new FormData(form);
    return clean({
      kind: kind,
      name: String(fd.get('name') || '').trim(),
      company: String(fd.get('company') || '').trim(),
      title: String(fd.get('title') || '').trim(),
      phone: String(fd.get('phone') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      city: String(fd.get('city') || '').trim(),
      tier: String(fd.get('tier') || '').trim(),
      headcount: fd.get('headcount') ? Number(fd.get('headcount')) : undefined,
      preferred_time: String(fd.get('preferred_time') || '').trim(),
      event_id: fd.get('event_id') ? Number(fd.get('event_id')) : undefined,
      notes: String(fd.get('notes') || '').trim(),
      consent: fd.get('consent') === 'on',
      status: 'pending'
    });
  }

  function checkCommon(d) {
    if (!d.name) return '请填写联系人姓名';
    if (!validatePhone(d.phone)) return '请输入正确的 11 位手机号';
    if (!d.consent) return '请先阅读并同意隐私说明';
    return '';
  }

  async function handleSubmit(form, kind, msgBox) {
    if (!sdkReady) {
      showMsg(msgBox, '网络组件尚未加载完成，请刷新页面后重试。', 'err');
      return;
    }
    // 蜜罐反垃圾
    var hp = form.querySelector('input[name="_hp"]');
    if (hp && hp.value) return;
    var d = collect(form, kind);
    var err = checkCommon(d);
    if (kind === 'event' && !d.event_id) err = err || '请选择要报名的活动场次';
    if (err) { showMsg(msgBox, err, 'err'); return; }
    if (rateLimited()) {
      showMsg(msgBox, '提交过于频繁，请 10 分钟后再试，或直接联系我们。', 'err');
      return;
    }
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = '提交中…';
    try {
      var res = await cloud.database.from('bookings').insert(d);
      if (res.error) {
        showMsg(msgBox, '提交未成功：' + (res.error.message || '请稍后重试'), 'err');
        btn.disabled = false;
        btn.textContent = kind === 'training' ? '提交内训预约' : '提交活动报名';
        return;
      }
      $('#formTabs').style.display = 'none';
      $all('.pane').forEach(function (p) { p.style.display = 'none'; });
      var ok = $('#formSuccess');
      ok.classList.add('show');
      ok.querySelector('h3').textContent = kind === 'training' ? '内训预约已提交' : '活动报名已提交';
      ok.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (e) {
      showMsg(msgBox, '网络异常，提交未成功，请稍后重试。', 'err');
      btn.disabled = false;
      btn.textContent = kind === 'training' ? '提交内训预约' : '提交活动报名';
    }
  }

  var f1 = $('#formTraining');
  if (f1) f1.addEventListener('submit', function (e) {
    e.preventDefault();
    handleSubmit(f1, 'training', $('#msgTraining'));
  });
  var f2 = $('#formEvent');
  if (f2) f2.addEventListener('submit', function (e) {
    e.preventDefault();
    handleSubmit(f2, 'event', $('#msgEvent'));
  });

  /* ---------- 隐私弹窗 ---------- */
  var dlg = $('#privacyDialog');
  $all('[data-privacy]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
    });
  });
  var closeBtn = $('#privacyClose');
  if (closeBtn) closeBtn.addEventListener('click', function () { dlg.close(); });

  /* ---------- 移动端导航 ---------- */
  var navEl = $('nav');
  var toggle = $('#navToggle');
  var menu = $('#mobileMenu');
  function closeMenu() {
    if (navEl) navEl.classList.remove('menu-open');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }
  if (navEl && toggle && menu) {
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = navEl.classList.toggle('menu-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'A') closeMenu();
    });
    document.addEventListener('click', function (e) {
      if (navEl.classList.contains('menu-open') && !navEl.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1000) closeMenu(); });
  }

  renderPartners();
  loadEvents();
})();
