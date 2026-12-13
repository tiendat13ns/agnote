// Việc cần làm: lịch tháng nhỏ bên trái + danh sách việc theo Ngày / Tuần / Tháng bên phải.
// Mỗi việc: tên, ngày, giờ (tùy chọn), màu, đánh dấu quan trọng. Việc chưa xong cứ nằm ở ngày cũ.
function createTasks(host, hooks) {
  const COLORS = [['acc', 'var(--acc)', 'Màu nhấn'], ['red', '#e5484d', 'Đỏ'], ['orange', '#f76b15', 'Cam'], ['yellow', '#e2a400', 'Vàng'],
    ['green', '#30a46c', 'Xanh lá'], ['blue', '#0090ff', 'Xanh dương'], ['gray', '#8b8d98', 'Xám']];
  const colorOf = k => (COLORS.find(c => c[0] === k) || COLORS[0])[1];
  const DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const DOWL = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const pad = n => String(n).padStart(2, '0');
  const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const monday = d => add(d, -((d.getDay() + 6) % 7));
  const dm = d => `${d.getDate()}/${d.getMonth() + 1}`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const ARROW = d => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const PREV = ARROW('M15 5l-7 7 7 7'), NEXT = ARROW('M9 5l7 7-7 7');

  let tasks = [];
  let today = key(new Date());
  let sel = today;
  let mode = localStorage.getItem('np_tmode') || 'day';
  let showLunar = localStorage.getItem('np_lunar') !== '0';
  let mview = parse(today.slice(0, 8) + '01');
  let openId = null;
  let hist = [], hi = -1, saveT = null;

  // ---------- Khung giao diện ----------
  host.innerHTML = `
    <aside class="tk-side">
      <div class="tk-mhead"><button data-a="mprev" title="Tháng trước">${PREV}</button><div class="tk-mt"><b class="tk-mtitle"></b><small class="tk-mlunar"></small></div><button data-a="mnext" title="Tháng sau">${NEXT}</button></div>
      <div class="tk-opts"><button class="tk-tog" data-a="lunar" title="Ẩn / hiện ngày âm lịch"><span class="sw"></span>Lịch âm</button></div>
      <div class="tk-grid"></div>
      <div class="tk-sum"></div>
    </aside>
    <section class="tk-main">
      <div class="tk-head">
        <div class="tk-ttl"><h1></h1><div class="tk-sub"></div></div>
        <div class="tk-nav"><button data-a="prev" title="Trước (←)">${PREV}</button><button data-a="today" title="Về hôm nay (T)">Hôm nay</button><button data-a="next" title="Sau (→)">${NEXT}</button></div>
        <div class="tk-seg"><button data-m="day">Ngày</button><button data-m="week">Tuần</button><button data-m="month">Tháng</button></div>
      </div>
      <label class="tk-add"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg><input class="tk-addin" autocomplete="off" spellcheck="false"></label>
      <div class="tk-list"></div>
    </section>`;
  const $ = s => host.querySelector(s);
  const addIn = $('.tk-addin'), list = $('.tk-list'), grid = $('.tk-grid');

  // ---------- Dữ liệu ----------
  const byId = id => tasks.find(t => t.id === id);
  const onDay = k => tasks.filter(t => t.date === k).sort(order);
  function order(a, b) {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.done) return (a.doneAt || 0) - (b.doneAt || 0);
    if (!!a.start !== !!b.start) return a.start ? 1 : -1;
    return (a.start || '').localeCompare(b.start || '') || (b.imp ? 1 : 0) - (a.imp ? 1 : 0) || a.created - b.created;
  }
  function commit() {
    const s = JSON.stringify(tasks);
    if (hist[hi] === s) return;
    hist = hist.slice(0, hi + 1);
    hist.push(s);
    if (hist.length > 150) hist.shift();
    hi = hist.length - 1;
    clearTimeout(saveT);
    saveT = setTimeout(flush, 300);
    count();
  }
  async function flush() {
    clearTimeout(saveT); saveT = null;
    try { await hooks.save(tasks); } catch (e) { hooks.toast('Không lưu được việc cần làm: ' + e.message); }
  }
  function restore(i) {
    hi = i;
    tasks = JSON.parse(hist[hi]);
    if (openId && !byId(openId)) openId = null;
    clearTimeout(saveT);
    saveT = setTimeout(flush, 300);
    count();
    render();
  }
  const count = () => hooks.onCount(tasks.filter(t => t.date === today && !t.done).length);

  // Gõ nhanh: "14:00 Họp nhóm", "9h30-11h Học AWS", "Nộp CV 17h", "!Việc gấp"
  const T1 = '(\\d{1,2})(?::(\\d{2})|[hg](\\d{2})?)';
  const RANGE = `${T1}(?:\\s*[-–]\\s*${T1})?`;
  const RE_HEAD = new RegExp(`^${RANGE}\\s+`, 'i'), RE_TAIL = new RegExp(`\\s+(?:lúc\\s+)?${RANGE}$`, 'i');
  const hm = (h, a, b) => { h = +h; const m = +(a ?? b ?? 0); return h < 24 && m < 60 ? pad(h) + ':' + pad(m) : null; };
  function parseQuick(raw) {
    let t = raw.trim(), imp = false, start = null, end = null;
    if (/^!|\s!$/.test(t)) { imp = true; t = t.replace(/^!\s*|\s*!$/g, ''); }
    const m = t.match(RE_HEAD) || t.match(RE_TAIL);
    if (m) {
      const a = hm(m[1], m[2], m[3]), b = m[4] ? hm(m[4], m[5], m[6]) : null;
      const rest = t.replace(m[0], ' ').trim();
      if (a && rest) { start = a; end = b && b > a ? b : null; t = rest; }
    }
    return { title: t, imp, start, end };
  }

  // ---------- Khoảng ngày đang xem ----------
  function range() {
    const d = parse(sel);
    if (mode === 'day') return [sel];
    if (mode === 'week') { const m = monday(d); return [0, 1, 2, 3, 4, 5, 6].map(i => key(add(m, i))); }
    const out = [];
    for (let x = new Date(d.getFullYear(), d.getMonth(), 1); x.getMonth() === d.getMonth(); x = add(x, 1)) out.push(key(x));
    return out;
  }
  function dayLabel(k) {
    const d = parse(k), diff = Math.round((d - parse(today)) / 864e5);
    return diff === 0 ? 'hôm nay' : diff === 1 ? 'ngày mai' : diff === -1 ? 'hôm qua' : `${DOWL[d.getDay()]} ${dm(d)}`;
  }
  function heading() {
    const d = parse(sel), r = range(), n = tasks.filter(t => r.includes(t.date)), done = n.filter(t => t.done).length;
    const stat = n.length ? ` · ${done}/${n.length} việc đã xong` : '';
    if (mode === 'day') {
      const l = dayLabel(sel), lu = Lunar.info(d);
      return { h: /^(hôm|ngày)/.test(l) ? l[0].toUpperCase() + l.slice(1) : DOWL[d.getDay()], s: `${DOWL[d.getDay()]}, ${dm(d)}/${d.getFullYear()}${showLunar ? ` · Âm lịch ${lu.full}` : ''}${lu.holiday ? ' · ' + lu.holiday : ''}${stat}` };
    }
    if (mode === 'week') {
      const a = parse(r[0]), b = parse(r[6]), w = Math.round((a - monday(parse(today))) / 6048e5);
      return { h: w === 0 ? 'Tuần này' : w === 1 ? 'Tuần sau' : w === -1 ? 'Tuần trước' : `Tuần ${dm(a)} – ${dm(b)}`, s: `${dm(a)} – ${dm(b)}/${b.getFullYear()}${stat}` };
    }
    return { h: `Tháng ${d.getMonth() + 1}, ${d.getFullYear()}`, s: (n.length ? `${done}/${n.length} việc đã xong` : 'Chưa có việc nào') };
  }

  // ---------- Vẽ ----------
  function render() {
    today = key(new Date());
    host.classList.toggle('nolunar', !showLunar);
    $('.tk-tog').classList.toggle('on', showLunar);
    const r = range(), inR = new Set(mode === 'day' ? [] : r);
    // Lịch tháng nhỏ
    $('.tk-mtitle').textContent = `Tháng ${mview.getMonth() + 1}, ${mview.getFullYear()}`;
    const la = Lunar.info(mview), lb = Lunar.info(new Date(mview.getFullYear(), mview.getMonth() + 1, 0));
    $('.tk-mlunar').textContent = `Âm lịch: tháng ${la.m}${la.leap ? ' nhuận' : ''}${la.m !== lb.m || la.leap !== lb.leap ? ` – ${lb.m}${lb.leap ? ' nhuận' : ''}` : ''}, năm ${Lunar.yearName(lb.y)}`;
    let g = DOW.slice(1).concat(DOW[0]).map(d => `<span class="dw">${d}</span>`).join('');
    const start = monday(mview);
    for (let i = 0; i < 42; i++) {
      const d = add(start, i), k = key(d), ts = onDay(k), lu = Lunar.info(d);
      const cls = ['tk-cell', d.getMonth() !== mview.getMonth() && 'out', k === today && 'today', k === sel && 'sel', inR.has(k) && 'rng', lu.off && 'off', lu.holiday && 'hol', (lu.d === 1 || lu.d === 15) && 'l1'].filter(Boolean).join(' ');
      const dots = ts.slice(0, 4).map(t => `<i class="${t.done ? 'd' : ''}" style="--c:${colorOf(t.color)}"></i>`).join('');
      const tip = `${DOWL[d.getDay()]} ${dm(d)}/${d.getFullYear()}${showLunar ? `\nÂm lịch: ${lu.full}` : ''}${lu.holiday ? '\n' + lu.holiday : ''}${ts.length ? `\n${ts.filter(t => !t.done).length} việc chưa xong / ${ts.length}` : ''}`;
      g += `<button class="${cls}" data-day="${k}" title="${esc(tip)}"><span class="n">${d.getDate()}</span><span class="lu">${lu.label}</span><span class="tk-dots">${dots}</span></button>`;
    }
    grid.innerHTML = g;
    // Tóm tắt
    const left = k => tasks.filter(t => t.date === k && !t.done).length;
    const wk = [0, 1, 2, 3, 4, 5, 6].map(i => key(add(monday(parse(today)), i))), wt = tasks.filter(t => wk.includes(t.date));
    $('.tk-sum').innerHTML = `<div>Hôm nay còn <b>${left(today)}</b> việc</div><div>Ngày mai có <b>${tasks.filter(t => t.date === key(add(parse(today), 1))).length}</b> việc</div><div>Tuần này xong <b>${wt.filter(t => t.done).length}/${wt.length}</b> việc</div>`;
    // Tiêu đề + chế độ
    const h = heading();
    $('.tk-head h1').textContent = h.h;
    $('.tk-sub').textContent = h.s;
    host.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    addIn.placeholder = `Thêm việc cho ${dayLabel(sel)}…  (vd: 14:00 Họp nhóm · 9h-11h Học AWS · !Việc gấp)`;
    // Danh sách
    let html = '';
    for (const k of r) {
      const ts = onDay(k);
      if (mode === 'month' && !ts.length) continue;
      const d = parse(k), done = ts.filter(t => t.done).length, lu = Lunar.info(d);
      html += `<section class="tk-day${k === sel && mode !== 'day' ? ' sel' : ''}${k === today ? ' today' : ''}" data-day="${k}">`;
      if (mode !== 'day') html += `<div class="tk-dh" data-pick="${k}"><b>${DOWL[d.getDay()]}</b><span class="dt">${dm(d)}</span><span class="lu" title="Âm lịch ${esc(lu.full)}">${lu.d}/${lu.m}${lu.leap ? 'N' : ''} ÂL</span>${k === today ? '<em>Hôm nay</em>' : ''}${lu.holiday ? `<em class="hol">${esc(lu.holiday)}</em>` : ''}<span class="cnt">${ts.length ? `${done}/${ts.length}` : ''}</span></div>`;
      html += ts.map(rowHtml).join('') || (mode === 'week' ? '<div class="tk-none">Trống</div>' : '');
      html += '</section>';
    }
    if (!html || (mode === 'day' && !onDay(sel).length)) html = `<div class="tk-empty">${mode === 'month' ? 'Tháng này chưa có việc nào.' : 'Chưa có việc nào cho ' + dayLabel(sel) + '.'}<br><span>Gõ vào ô phía trên rồi nhấn Enter để thêm.</span></div>` + (mode === 'day' ? '' : html);
    list.innerHTML = html;
  }
  function rowHtml(t) {
    const time = t.start ? (t.end ? `${t.start}–${t.end}` : t.start) : '';
    let h = `<div class="tk-row${t.done ? ' done' : ''}${t.id === openId ? ' open' : ''}" data-id="${t.id}" draggable="true" style="--c:${colorOf(t.color)}">` +
      `<button class="tk-chk" title="${t.done ? 'Bỏ đánh dấu xong' : 'Đánh dấu đã xong'}">${CHECK}</button>` +
      (time ? `<span class="tk-time">${time}</span>` : '') +
      `<span class="tk-tt">${esc(t.title)}</span>` +
      (t.imp ? '<span class="tk-imp" title="Quan trọng">!</span>' : '') + '</div>';
    if (t.id === openId) {
      h += `<div class="tk-edit" data-id="${t.id}">
        <input class="tk-e-title" value="${esc(t.title)}" placeholder="Tên việc" autocomplete="off" spellcheck="false">
        <div class="tk-f">
          <label>Ngày <input type="date" class="tk-e-date" value="${t.date}"></label>
          <label>Từ <input type="time" class="tk-e-start" value="${t.start || ''}"></label>
          <label>Đến <input type="time" class="tk-e-end" value="${t.end || ''}"${t.start ? '' : ' disabled'}></label>
        </div>
        <div class="tk-f">
          <span class="tk-sws">${COLORS.map(c => `<button class="tk-sw${(t.color || 'acc') === c[0] ? ' on' : ''}" data-color="${c[0]}" title="${c[2]}" style="--c:${c[1]}"></button>`).join('')}</span>
          <button class="tk-impbtn${t.imp ? ' on' : ''}" title="Đánh dấu quan trọng"><b>!</b> Quan trọng</button>
          <span class="grow"></span>
          <button class="tk-del" title="Xóa việc này (Delete)">Xóa</button>
          <button class="tk-close primary">Xong</button>
        </div>
      </div>`;
    }
    return h;
  }

  // ---------- Thao tác ----------
  function select(k, { keepMonth = false } = {}) {
    sel = k;
    if (!keepMonth) mview = parse(k.slice(0, 8) + '01');
    render();
  }
  function shift(dir) {
    const d = parse(sel);
    if (mode === 'day') return select(key(add(d, dir)));
    if (mode === 'week') return select(key(add(d, 7 * dir)));
    const m = new Date(d.getFullYear(), d.getMonth() + dir, 1);
    select(m.getFullYear() === new Date().getFullYear() && m.getMonth() === new Date().getMonth() ? today : key(m));
  }
  function setMode(m) { mode = m; localStorage.setItem('np_tmode', m); render(); }
  function addTask() {
    const raw = addIn.value;
    if (!raw.trim()) return;
    const q = parseQuick(raw);
    tasks.push({ id: uid(), title: q.title, date: sel, start: q.start, end: q.end, color: 'acc', imp: q.imp, done: false, created: Date.now() });
    addIn.value = '';
    commit();
    render();
  }
  function update(id, patch, { rerender = true } = {}) {
    const t = byId(id);
    if (!t) return;
    Object.assign(t, patch);
    commit();
    if (rerender) render();
  }
  function removeTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    if (openId === id) openId = null;
    commit();
    render();
    hooks.toast('Đã xóa việc — Ctrl+Z để hoàn tác');
  }
  function moveTo(id, k) {
    const t = byId(id);
    if (!t || t.date === k) return;
    t.date = k;
    commit();
    render();
    if (!range().includes(k)) hooks.toast(`Đã chuyển sang ${dayLabel(k)}`);
  }
  function toggleOpen(id) {
    openId = openId === id ? null : id;
    render();
    if (openId) { const i = list.querySelector('.tk-e-title'); i.focus(); i.select(); }
  }

  host.addEventListener('click', e => {
    const a = e.target.closest('[data-a]');
    if (a) {
      const k = a.dataset.a;
      if (k === 'mprev' || k === 'mnext') { mview = new Date(mview.getFullYear(), mview.getMonth() + (k === 'mnext' ? 1 : -1), 1); render(); }
      else if (k === 'prev' || k === 'next') shift(k === 'next' ? 1 : -1);
      else if (k === 'today') select(today);
      else if (k === 'lunar') { showLunar = !showLunar; localStorage.setItem('np_lunar', showLunar ? '1' : '0'); render(); }
      return;
    }
    const m = e.target.closest('[data-m]');
    if (m) return setMode(m.dataset.m);
    const cell = e.target.closest('.tk-cell');
    if (cell) return select(cell.dataset.day, { keepMonth: parse(cell.dataset.day).getMonth() === mview.getMonth() });
    const pick = e.target.closest('[data-pick]');
    if (pick) { sel = pick.dataset.pick; render(); addIn.focus(); return; }
    const row = e.target.closest('.tk-row');
    if (row) {
      if (e.target.closest('.tk-chk')) { const t = byId(row.dataset.id); update(t.id, { done: !t.done, doneAt: t.done ? null : Date.now() }); }
      else toggleOpen(row.dataset.id);
      return;
    }
    const ed = e.target.closest('.tk-edit');
    if (ed) {
      const id = ed.dataset.id, t = byId(id);
      const sw = e.target.closest('[data-color]');
      if (sw) update(id, { color: sw.dataset.color });
      else if (e.target.closest('.tk-impbtn')) update(id, { imp: !t.imp });
      else if (e.target.closest('.tk-del')) removeTask(id);
      else if (e.target.closest('.tk-close')) { openId = null; render(); }
    }
  });
  host.addEventListener('dblclick', e => {
    const cell = e.target.closest('.tk-cell');
    if (cell) { mode = 'day'; localStorage.setItem('np_tmode', 'day'); select(cell.dataset.day); addIn.focus(); }
  });
  // Sửa trong khung chi tiết
  host.addEventListener('input', e => {
    if (!e.target.classList.contains('tk-e-title')) return;
    const id = e.target.closest('.tk-edit').dataset.id, t = byId(id);
    if (!t) return;
    t.title = e.target.value;
    const tt = list.querySelector(`.tk-row[data-id="${id}"] .tk-tt`);
    if (tt) tt.textContent = t.title;
  });
  host.addEventListener('change', e => {
    const ed = e.target.closest('.tk-edit');
    if (!ed) return;
    const id = ed.dataset.id, t = byId(id), c = e.target.classList;
    if (!t) return;
    if (c.contains('tk-e-title')) { if (!t.title.trim()) t.title = 'Không tên'; commit(); }
    else if (c.contains('tk-e-date')) { if (e.target.value) moveTo(id, e.target.value); }
    else if (c.contains('tk-e-start')) { const s = e.target.value || null; update(id, { start: s, end: s && t.end && t.end > s ? t.end : null }); }
    else if (c.contains('tk-e-end')) { const v = e.target.value || null; update(id, { end: v && t.start && v > t.start ? v : null }); }
  });
  host.addEventListener('keydown', e => {
    if (e.target === addIn) {
      if (e.key === 'Enter') { e.preventDefault(); addTask(); }
      else if (e.key === 'Escape') { addIn.value = ''; addIn.blur(); }
      return;
    }
    if (e.target.classList.contains('tk-e-title') && (e.key === 'Enter' || e.key === 'Escape')) {
      e.preventDefault();
      e.target.dispatchEvent(new Event('change', { bubbles: true }));
      openId = null;
      render();
    }
  });

  // Kéo một việc thả vào ngày khác (trên lịch nhỏ hoặc trong danh sách)
  let dragId = null;
  host.addEventListener('dragstart', e => {
    const row = e.target.closest && e.target.closest('.tk-row');
    if (!row) return;
    dragId = row.dataset.id;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', byId(dragId)?.title || '');
  });
  const dropTarget = e => e.target.closest && e.target.closest('.tk-cell,.tk-day');
  host.addEventListener('dragover', e => {
    const t = dragId && dropTarget(e);
    if (!t) return;
    e.preventDefault();
    host.querySelectorAll('.drop').forEach(x => x !== t && x.classList.remove('drop'));
    t.classList.add('drop');
  });
  host.addEventListener('dragleave', e => { const t = dropTarget(e); if (t && !t.contains(e.relatedTarget)) t.classList.remove('drop'); });
  host.addEventListener('drop', e => {
    const t = dragId && dropTarget(e);
    if (!t) return;
    e.preventDefault();
    moveTo(dragId, t.dataset.day);
  });
  host.addEventListener('dragend', () => { dragId = null; host.querySelectorAll('.drop').forEach(x => x.classList.remove('drop')); });

  // Phím tắt khi đang ở trang Việc cần làm
  const typing = t => t && t.closest && t.closest('input,textarea,select,[contenteditable="true"]');
  document.addEventListener('keydown', e => {
    if (!hooks.active() || typing(e.target)) return;
    const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (c && k === 'z' && !e.shiftKey) { e.preventDefault(); if (hi > 0) restore(hi - 1); }
    else if (c && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); if (hi < hist.length - 1) restore(hi + 1); }
    else if (c || e.altKey) return;
    else if (k === 'arrowleft' || k === 'arrowright') { e.preventDefault(); shift(k === 'arrowright' ? 1 : -1); }
    else if (k === 't') { e.preventDefault(); select(today); }
    else if (k === 'n') { e.preventDefault(); addIn.focus(); }
    else if (k === 'delete' && openId) { e.preventDefault(); removeTask(openId); }
    else if (k === 'escape' && openId) { openId = null; render(); }
  });

  // Qua nửa đêm thì cập nhật "hôm nay"
  setInterval(() => { if (key(new Date()) !== today) { const was = sel === today; today = key(new Date()); if (was) sel = today; render(); count(); } }, 30000);

  return {
    async init() {
      try { const l = await hooks.load(); tasks = Array.isArray(l) ? l : []; } catch { tasks = []; }
      hist = [JSON.stringify(tasks)]; hi = 0;
      count();
    },
    show() { render(); addIn.focus(); },
    flush: () => (saveT ? flush() : Promise.resolve())
  };
}
