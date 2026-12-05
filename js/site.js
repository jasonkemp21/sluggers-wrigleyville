/* Sluggers concept. No framework, no build step.
   Edit hours in HOURS below and in the two tables in index.html. */
(function () {
  'use strict';

  /* ---------- Hours: 0 = Sunday. Times are hours on a 24h clock; close past midnight is 24 + hour. ---------- */
  var HOURS = [
    { open: 11, close: 26 }, // Sun 11am to 2am
    { open: 15, close: 26 }, // Mon 3pm to 2am
    { open: 15, close: 26 }, // Tue
    { open: 15, close: 26 }, // Wed
    { open: 15, close: 26 }, // Thu
    { open: 11, close: 26 }, // Fri 11am to 2am
    { open: 11, close: 27 }  // Sat 11am to 3am
  ];
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var STORE_KEY = 'sluggers-concept-requests-v1';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- Chicago clock ---------- */
  function chicagoNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      var o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
      var hour = parseInt(o.hour, 10) % 24;
      return { day: day, hours: hour + parseInt(o.minute, 10) / 60 };
    } catch (e) {
      var d = new Date();
      return { day: d.getDay(), hours: d.getHours() + d.getMinutes() / 60 };
    }
  }
  function fmtHour(h) {
    h = h % 24;
    var suffix = h >= 12 ? 'pm' : 'am';
    var n = h % 12; if (n === 0) n = 12;
    return n + suffix;
  }
  function openState(now) {
    var today = HOURS[now.day];
    var yesterday = HOURS[(now.day + 6) % 7];
    if (now.hours + 24 < yesterday.close) return { open: true, text: 'Open now until ' + fmtHour(yesterday.close) + ', by posted hours.' };
    if (now.hours >= today.open) return { open: true, text: 'Open now until ' + fmtHour(today.close) + ', by posted hours.' };
    return { open: false, text: 'Closed right now. Opens at ' + fmtHour(today.open) + ' today.' };
  }
  function pianoLine(day) {
    if (day === 4) return 'Tonight on the main level.';
    if (day === 5) return 'Tonight upstairs. Doors open at 10:00 pm.';
    if (day === 6) return 'Tonight upstairs. Doors open at 9:00 pm.';
    return 'Next up Thursday on the main level. Fridays and Saturdays upstairs.';
  }
  function paintHours() {
    var now = chicagoNow();
    if (now.day < 0) return;
    var state = openState(now);
    [['#open-status', '#open-text'], ['#open-status-visit', '#open-text-visit']].forEach(function (pair) {
      var wrap = $(pair[0]), text = $(pair[1]);
      if (!wrap || !text) return;
      wrap.setAttribute('data-open', state.open ? 'yes' : 'no');
      text.textContent = state.text;
    });
    $all('#linescore [data-day]').forEach(function (cell) {
      cell.classList.toggle('is-today', Number(cell.getAttribute('data-day')) === now.day);
    });
    $all('#hours-table tr[data-day]').forEach(function (row) {
      row.classList.toggle('is-today', Number(row.getAttribute('data-day')) === now.day);
    });
    var pl = $('#piano-line');
    if (pl) pl.textContent = pianoLine(now.day);
  }

  /* ---------- Storage, with an in-memory fallback ---------- */
  var memory = [];
  function readRequests() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) { return memory.slice(); }
  }
  function writeRequests(list) {
    memory = list.slice();
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) { /* stays in memory */ }
  }

  /* ---------- Toast ---------- */
  var toastTimer;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg; el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 3200);
  }

  /* ---------- Router: #/parties and #parties both work ---------- */
  var ROUTES = ['home', 'parties', 'cages', 'pianos', 'menu', 'story', 'visit', 'admin'];
  var firstPaint = true;
  function currentRoute() {
    var h = (window.location.hash || '').replace(/^#\/?/, '').split(/[/?]/)[0].toLowerCase();
    if (h === '' || h === 'main') return 'home';
    return ROUTES.indexOf(h) >= 0 ? h : 'home';
  }
  function showRoute() {
    if ((window.location.hash || '') === '#main') return; // skip link
    var route = currentRoute();
    var active;
    $all('.route').forEach(function (sec) {
      var on = sec.getAttribute('data-route') === route;
      sec.hidden = !on;
      if (on) active = sec;
    });
    $all('[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === route) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (active) document.title = active.getAttribute('data-title') || document.title;
    closeNav();
    if (route === 'admin') renderAdmin();
    if (!firstPaint) {
      window.scrollTo(0, 0);
      var h1 = active && $('h1', active);
      if (h1) { try { h1.focus({ preventScroll: true }); } catch (e) { h1.focus(); } }
    }
    firstPaint = false;
  }

  /* ---------- Phone nav ---------- */
  function closeNav() {
    var nav = $('#site-nav'), btn = $('#nav-toggle');
    if (nav) nav.classList.remove('is-open');
    if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'Menu'; }
  }
  function initNav() {
    var nav = $('#site-nav'), btn = $('#nav-toggle');
    if (!nav || !btn) return;
    btn.addEventListener('click', function () {
      var open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Close' : 'Menu';
    });
  }

  /* ---------- Tabs (food menu and About panel share this) ---------- */
  function initTabs(tablist, panelsHiddenWithoutJs) {
    if (!tablist) return;
    var tabs = $all('[role="tab"]', tablist);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab, false); });
      tab.addEventListener('keydown', function (ev) {
        var next = null;
        if (ev.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        if (ev.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (ev.key === 'Home') next = tabs[0];
        if (ev.key === 'End') next = tabs[tabs.length - 1];
        if (next) { ev.preventDefault(); select(next, true); next.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
      });
    });
    tablist.hidden = false;
    select(tabs[0], false);
  }

  /* ---------- About dialog ---------- */
  function initAbout() {
    var dlg = $('#about');
    if (!dlg) return;
    function open() {
      if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); }
      else dlg.setAttribute('open', '');
    }
    function close() {
      if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
    }
    $all('[data-open-about]').forEach(function (b) { b.addEventListener('click', open); });
    $('#about-close').addEventListener('click', close);
    $all('[data-close-about]', dlg).forEach(function (a) { a.addEventListener('click', close); });
    dlg.addEventListener('click', function (ev) { if (ev.target === dlg) close(); });
    initTabs($('[role="tablist"]', dlg));
  }

  /* ---------- Party request ---------- */
  function prettyDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return '';
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return DAY_NAMES[d.getDay()] + ', ' + months[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
  }
  function formData(form) {
    var occ = $('input[name="occasion"]:checked', form);
    var fmt = $('input[name="format"]:checked', form);
    return {
      occasion: occ ? occ.value : '',
      date: form.elements.date.value,
      time: form.elements.time.value.trim(),
      format: fmt ? fmt.value : '',
      guests: form.elements.guests.value.trim(),
      addons: $all('input[name="addons"]:checked', form).map(function (i) { return i.value; }),
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      email: form.elements.email.value.trim(),
      notes: form.elements.notes.value.trim()
    };
  }
  function setSum(id, value, emptyText) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = value || emptyText;
    el.classList.toggle('empty', !value);
  }
  function paintLineup(form) {
    var d = formData(form);
    setSum('sum-occasion', d.occasion, 'Not picked yet');
    setSum('sum-date', d.date ? prettyDate(d.date) + (d.time ? ', ' + d.time : '') : '', 'Not picked yet');
    setSum('sum-format', d.format, 'Not picked yet');
    setSum('sum-guests', d.guests ? d.guests + (Number(d.guests) === 1 ? ' guest' : ' guests') : '', 'Not picked yet');
    setSum('sum-addons', d.addons.join(', '), 'None');
  }
  function validate(form, d) {
    var problems = [];
    function flag(el, bad) { if (el) { if (bad) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); } }
    if (!d.occasion) problems.push({ msg: 'Pick an occasion.', el: $('#occ-birthday') });
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.date);
    var dateBad = !m || new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) < today;
    flag(form.elements.date, dateBad);
    if (dateBad) problems.push({ msg: 'Choose a date, today or later.', el: form.elements.date });
    if (!d.format) problems.push({ msg: 'Say if it is pre-game, post-game or a non-game day.', el: $('#fmt-pre') });
    var n = Number(d.guests);
    var guestsBad = !d.guests || !isFinite(n) || n < 25 || Math.floor(n) !== n;
    flag(form.elements.guests, guestsBad);
    if (guestsBad) problems.push({ msg: (n > 0 && n < 25) ? 'Private parties start at 25 guests. For a smaller group, call 773-248-0055 or just come in.' : 'Enter the number of guests, 25 or more.', el: form.elements.guests });
    flag(form.elements.name, !d.name);
    if (!d.name) problems.push({ msg: 'Add your name.', el: form.elements.name });
    var phoneBad = d.phone.replace(/\D/g, '').length < 10;
    flag(form.elements.phone, phoneBad);
    if (phoneBad) problems.push({ msg: 'Add a phone number with area code.', el: form.elements.phone });
    var emailBad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email);
    flag(form.elements.email, emailBad);
    if (emailBad) problems.push({ msg: 'Add an email address we can reply to.', el: form.elements.email });
    return problems;
  }
  function initParty() {
    var form = $('#party-form');
    if (!form) return;
    var err = $('#party-error'), done = $('#party-done');
    try {
      var t = new Date();
      form.elements.date.min = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    } catch (e) { /* older browsers: validation still runs on submit */ }
    form.addEventListener('input', function () { paintLineup(form); });
    form.addEventListener('change', function () { paintLineup(form); });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var d = formData(form);
      var problems = validate(form, d);
      if (problems.length) {
        err.innerHTML = '';
        var p = document.createElement('p');
        p.textContent = problems.length === 1 ? problems[0].msg : 'A few things to fix:';
        err.appendChild(p);
        if (problems.length > 1) {
          var ul = document.createElement('ul');
          ul.style.margin = '6px 0 0'; ul.style.paddingLeft = '20px';
          problems.forEach(function (pr) { var li = document.createElement('li'); li.textContent = pr.msg; ul.appendChild(li); });
          err.appendChild(ul);
        }
        err.hidden = false;
        if (problems[0].el && problems[0].el.focus) problems[0].el.focus();
        err.scrollIntoView({ block: 'center' });
        return;
      }
      err.hidden = true;
      d.id = 'r' + Date.now().toString(36);
      d.savedAt = new Date().toISOString();
      d.status = 'new';
      var list = readRequests();
      list.unshift(d);
      writeRequests(list);
      form.reset();
      paintLineup(form);
      // keep the submitted card on screen
      setSum('sum-occasion', d.occasion, '');
      setSum('sum-date', prettyDate(d.date) + (d.time ? ', ' + d.time : ''), '');
      setSum('sum-format', d.format, '');
      setSum('sum-guests', d.guests + ' guests', '');
      setSum('sum-addons', d.addons.join(', '), 'None');
      done.hidden = false;
      toast('Saved to the demo inbox. Nothing was sent.');
      var title = $('#party-done-title');
      done.scrollIntoView({ block: 'center' });
      if (title) { try { title.focus({ preventScroll: true }); } catch (e) { title.focus(); } }
    });
    // "Add it to a party request" buttons on the cages and pianos pages
    $all('[data-preselect]').forEach(function (a) {
      a.addEventListener('click', function () {
        var box = document.getElementById(a.getAttribute('data-preselect'));
        if (box) { box.checked = true; paintLineup(form); }
      });
    });
    paintLineup(form);
  }

  /* ---------- Staff inbox demo ---------- */
  var SAMPLE = {
    id: 'sample', sample: true, status: 'new', savedAt: null,
    occasion: 'Corporate event', date: '', time: '6:30 pm', format: 'Non-game day, 3 hour drink package',
    guests: '40', addons: ['Private game room package', 'Appetizer buffet'],
    name: 'Sample Guest', phone: '312-555-0100', email: 'sample@example.com', notes: 'Sample data so the inbox is not empty.'
  };
  function row(dl, label, value) {
    if (!value) return;
    var wrap = document.createElement('div');
    var dt = document.createElement('dt'); dt.textContent = label;
    var dd = document.createElement('dd'); dd.textContent = value;
    wrap.appendChild(dt); wrap.appendChild(dd); dl.appendChild(wrap);
  }
  function renderAdmin() {
    var listEl = $('#admin-list'), countEl = $('#admin-count');
    if (!listEl) return;
    var list = readRequests();
    listEl.innerHTML = '';
    countEl.textContent = list.length + (list.length === 1 ? ' request' : ' requests') + ' in this browser';
    var shown = list.length ? list : [SAMPLE];
    shown.forEach(function (r) {
      var item = document.createElement('article');
      item.className = 'paper admin-item' + (r.status === 'done' ? ' is-done' : '');
      var pad = document.createElement('div'); pad.className = 'paper-pad';
      var head = document.createElement('div'); head.className = 'stack-s';
      var pill = document.createElement('span');
      pill.className = 'pill' + (r.status === 'done' ? '' : ' new');
      pill.textContent = r.sample ? 'Example' : (r.status === 'done' ? 'Handled' : 'New');
      var h = document.createElement('h2');
      h.textContent = r.name + ', ' + r.occasion.toLowerCase() + ' for ' + r.guests;
      var meta = document.createElement('p'); meta.className = 'admin-meta';
      meta.textContent = r.sample ? 'Sample data. Send a request from the Parties page to see a real one here.' : 'Received ' + new Date(r.savedAt).toLocaleString();
      head.appendChild(pill); head.appendChild(h); head.appendChild(meta);
      var dl = document.createElement('dl'); dl.className = 'lineup-list'; dl.style.marginTop = '0';
      row(dl, 'Date', (r.date ? prettyDate(r.date) : 'Sample date') + (r.time ? ', ' + r.time : ''));
      row(dl, 'Format', r.format);
      row(dl, 'Add-ons', (r.addons || []).join(', '));
      row(dl, 'Phone', r.phone);
      row(dl, 'Email', r.email);
      row(dl, 'Notes', r.notes);
      pad.appendChild(head); pad.appendChild(dl);
      if (!r.sample) {
        var actions = document.createElement('div'); actions.className = 'admin-actions';
        var toggle = document.createElement('button');
        toggle.type = 'button'; toggle.className = 'btn btn-ink';
        toggle.textContent = r.status === 'done' ? 'Mark as new' : 'Mark handled';
        toggle.addEventListener('click', function () {
          var all = readRequests();
          all.forEach(function (x) { if (x.id === r.id) x.status = x.status === 'done' ? 'new' : 'done'; });
          writeRequests(all); renderAdmin();
        });
        var del = document.createElement('button');
        del.type = 'button'; del.className = 'btn btn-paperline'; del.textContent = 'Delete';
        del.addEventListener('click', function () {
          writeRequests(readRequests().filter(function (x) { return x.id !== r.id; }));
          renderAdmin(); toast('Request deleted.');
        });
        actions.appendChild(toggle); actions.appendChild(del); pad.appendChild(actions);
      }
      item.appendChild(pad); listEl.appendChild(item);
    });
  }
  function initAdmin() {
    var clear = $('#admin-clear'), wrap = $('#admin-clear-wrap'), confirmBox = $('#admin-confirm');
    if (!clear) return;
    clear.addEventListener('click', function () { wrap.hidden = true; confirmBox.hidden = false; $('#admin-clear-no').focus(); });
    $('#admin-clear-no').addEventListener('click', function () { confirmBox.hidden = true; wrap.hidden = false; clear.focus(); });
    $('#admin-clear-yes').addEventListener('click', function () {
      writeRequests([]); confirmBox.hidden = true; wrap.hidden = false; renderAdmin(); toast('Demo inbox cleared.');
    });
  }

  /* ---------- Boot ---------- */
  function boot() {
    initNav();
    initAbout();
    initTabs($('#menu-tabs'));
    initParty();
    initAdmin();
    paintHours();
    setInterval(paintHours, 60000);
    window.addEventListener('hashchange', showRoute);
    showRoute();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
