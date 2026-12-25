// Việc cần làm: lịch tháng nhỏ bên trái + danh sách việc theo Ngày / Tuần bên phải; Tháng là lưới lớn chiếm trọn bề ngang.
// Mỗi việc: tên, ngày, giờ (tùy chọn), màu, đánh dấu quan trọng. Việc chưa xong cứ nằm ở ngày cũ.
function createTasks(host, hooks) {
  const COLORS = [['acc', 'var(--acc)', _t('Màu nhấn')], ['red', '#e5484d', _t('Đỏ')], ['orange', '#f76b15', _t('Cam')], ['yellow', '#e2a400', _t('Vàng')],
    ['green', '#30a46c', _t('Xanh lá')], ['blue', '#0090ff', _t('Xanh dương')], ['gray', '#8b8d98', _t('Xám')]];
  const colorOf = k => (COLORS.find(c => c[0] === k) || COLORS[0])[1];
  const F = I18N.fmt;
  const DOW = [0, 1, 2, 3, 4, 5, 6].map(F.dowShort);
  const DOWL = [0, 1, 2, 3, 4, 5, 6].map(F.dow);
  const pad = n => String(n).padStart(2, '0');
  const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const monday = d => add(d, -((d.getDay() + 6) % 7));
  const dm = F.dm, dmy = F.dmy;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const ARROW = d => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const PREV = ARROW('M15 5l-7 7 7 7'), NEXT = ARROW('M9 5l7 7-7 7');
  const PEN = ARROW('M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3z M13.5 7.5l3 3');

  let tasks = [];
  let today = key(new Date());
  let sel = today;
  let mode = localStorage.getItem('np_tmode') || 'day';
  let showLunar = localStorage.getItem('np_lunar') !== '0';
  let mview = parse(today.slice(0, 8) + '01');
  let openId = null;
  // Việc của những ngày trước chưa xong: nhắc lại ở đầu trang hôm nay. Vừa tick ở đó thì vẫn nằm yên tại chỗ tới khi rời trang
  const lateDone = new Set();
  let lateAll = false;
  const LATE_MAX = 5;
  // Lưới tháng: ngày đang mở ô gõ nhanh ngay trong ô lịch (khung hẹp thì chế độ Tháng vẫn là danh sách)
  let addDay = null, drawing = false;
  const gridOn = () => mode === 'month' && !host.classList.contains('narrow');
  let hist = [], hi = -1, saveT = null;

  // ---------- Khung giao diện ----------
  host.innerHTML = `
    <aside class="tk-side">
      <div class="tk-mhead"><button data-a="mprev" title="${_t('Tháng trước')}">${PREV}</button><div class="tk-mt"><b class="tk-mtitle"></b><small class="tk-mlunar"></small></div><button data-a="mnext" title="${_t('Tháng sau')}">${NEXT}</button></div>
      <div class="tk-opts"><button class="tk-tog" data-a="lunar" title="${_t('Ẩn / hiện ngày âm lịch')}"><span class="sw"></span>${_t('Lịch âm')}</button></div>
      <div class="tk-grid"></div>
      <div class="tk-sum"></div>
    </aside>
    <section class="tk-main">
      <div class="tk-head">
        <div class="tk-ttl"><h1></h1><div class="tk-sub"></div></div>
        <button class="tk-tog tk-tog2" data-a="lunar" title="${_t('Ẩn / hiện ngày âm lịch')}"><span class="sw"></span>${_t('Lịch âm')}</button>
        <div class="tk-nav"><button data-a="prev" title="${_t('Trước (←)')}">${PREV}</button><button data-a="today" title="${_t('Về hôm nay (T)')}">${_t('Hôm nay')}</button><button data-a="next" title="${_t('Sau (→)')}">${NEXT}</button></div>
        <div class="tk-seg"><button data-m="day">${_t('Ngày')}</button><button data-m="week">${_t('Tuần')}</button><button data-m="month">${_t('Tháng')}</button></div>
      </div>
      <label class="tk-add"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg><input class="tk-addin" autocomplete="off" spellcheck="false"></label>
      <div class="tk-list"></div>
    </section>`;
  const $ = s => host.querySelector(s);
  const addIn = $('.tk-addin'), list = $('.tk-list'), grid = $('.tk-grid');

  // ---------- Dữ liệu ----------
  const byId = id => tasks.find(t => t.id === id);
  const onDay = k => tasks.filter(t => t.date === k).sort(order);
  // Thứ tự: ngày nào người dùng đã tự kéo xếp lại (có ord) thì theo đó; còn lại theo giờ / quan trọng / lúc tạo.
  // Tick xong vẫn nằm yên tại chỗ (không dồn xuống cuối)
  function order(a, b) {
    const oa = a.ord ?? Infinity, ob = b.ord ?? Infinity;
    if (oa !== ob) return oa - ob;
    if (!!a.start !== !!b.start) return a.start ? 1 : -1;
    return (a.start || '').localeCompare(b.start || '') || (b.imp ? 1 : 0) - (a.imp ? 1 : 0) || a.created - b.created;
  }
  // Việc mới / chuyển sang một ngày đã được xếp tay: đứng cuối danh sách ngày đó
  function placeEnd(t) {
    delete t.ord;
    const o = tasks.filter(x => x !== t && x.date === t.date && x.ord != null).map(x => x.ord);
    if (o.length) t.ord = Math.max(...o) + 1;
  }
  // Kéo thả để đổi thứ tự: đặt việc id vào ngày day, ngay trước việc beforeId (null = cuối ngày)
  function reorder(id, day, beforeId) {
    const t = byId(id);
    if (!t || id === beforeId) return;
    const was = t.date;
    t.date = day;
    const l = onDay(day).filter(x => x !== t);
    const i = beforeId ? l.findIndex(x => x.id === beforeId) : -1;
    l.splice(i < 0 ? l.length : i, 0, t);
    l.forEach((x, n) => (x.ord = n));
    commit();
    render();
    if (was !== day && !range().includes(day)) hooks.toast(_t('Đã chuyển sang {d}', { d: dayLabel(day) }));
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
    try { await hooks.save(tasks); } catch (e) { hooks.toast(_t('Không lưu được việc cần làm: {e}', { e: e.message })); }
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

  // Gõ nhanh: "14:00 Họp nhóm", "9h30-11h Học AWS", "Nộp CV 17h", "!Việc gấp",
  // "Call mom at 3pm", "Reunión a las 10:30", "14時 会議", "9時〜11時 勉強"
  const T1 = '(\\d{1,2})(?:(?::(\\d{2})|[hg](\\d{2})?|時(?:(\\d{1,2})分)?)(?:\\s*([ap])\\.?m\\.?)?|\\s*([ap])\\.?m\\.?)';
  const RANGE = `${T1}(?:\\s*(?:[-–~〜]|から)\\s*${T1})?`;
  const RE_HEAD = new RegExp(`^${RANGE}(?:\\s+|(?<=[時分])\\s*(?:に|から)?)`, 'i');
  const RE_TAIL = new RegExp(`\\s+(?:(?:lúc|at|a\\s+las?|@)\\s+)?${RANGE}$`, 'i');
  const hm = (h, a, b, c, p1, p2) => {
    h = +h;
    const m = +(a ?? b ?? c ?? 0), ap = (p1 || p2 || '').toLowerCase();
    if (ap) { if (h < 1 || h > 12) return null; h = (h % 12) + (ap === 'p' ? 12 : 0); }
    return h < 24 && m < 60 ? pad(h) + ':' + pad(m) : null;
  };
  function parseQuick(raw) {
    let t = raw.trim(), imp = false, start = null, end = null;
    if (/^!|\s!$/.test(t)) { imp = true; t = t.replace(/^!\s*|\s*!$/g, ''); }
    const m = t.match(RE_HEAD) || t.match(RE_TAIL);
    if (m) {
      const a = hm(...m.slice(1, 7)), b = m[7] ? hm(...m.slice(7, 13)) : null;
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
    return diff === 0 ? _t('hôm nay') : diff === 1 ? _t('ngày mai') : diff === -1 ? _t('hôm qua') : `${DOWL[d.getDay()]} ${dm(d)}`;
  }
  const relDay = k => Math.abs(Math.round((parse(k) - parse(today)) / 864e5)) <= 1;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  function heading() {
    const d = parse(sel), r = range(), n = tasks.filter(t => r.includes(t.date)), done = n.filter(t => t.done).length;
    const stat = n.length ? ' · ' + _t('{a}/{b} việc đã xong', { a: done, b: n.length }) : '';
    if (mode === 'day') {
      const lu = Lunar.info(d);
      return { h: relDay(sel) ? cap(dayLabel(sel)) : DOWL[d.getDay()], s: `${F.full(d)}${showLunar ? ' · ' + _t('Âm lịch {x}', { x: lu.full }) : ''}${lu.holiday ? ' · ' + lu.holiday : ''}${stat}` };
    }
    if (mode === 'week') {
      const a = parse(r[0]), b = parse(r[6]), w = Math.round((a - monday(parse(today))) / 6048e5);
      return { h: w === 0 ? _t('Tuần này') : w === 1 ? _t('Tuần sau') : w === -1 ? _t('Tuần trước') : _t('Tuần {a} – {b}', { a: dm(a), b: dm(b) }), s: `${F.span(a, b)}${stat}` };
    }
    return { h: F.month(d.getFullYear(), d.getMonth()), s: (n.length ? _t('{a}/{b} việc đã xong', { a: done, b: n.length }) : _t('Chưa có việc nào')) };
  }

  // ---------- Vẽ ----------
  function render() {
    today = key(new Date());
    host.classList.toggle('nolunar', !showLunar);
    host.querySelectorAll('.tk-tog').forEach(b => b.classList.toggle('on', showLunar));
    host.classList.toggle('mgrid', gridOn());
    const r = range(), inR = new Set(mode === 'day' ? [] : r);
    // Lịch tháng nhỏ
    $('.tk-mtitle').textContent = F.month(mview.getFullYear(), mview.getMonth());
    const la = Lunar.info(mview), lb = Lunar.info(new Date(mview.getFullYear(), mview.getMonth() + 1, 0));
    const lm = x => _t('{m}{leap}', { m: x.m, leap: x.leap ? _t(' (nhuận)') : '' });
    $('.tk-mlunar').textContent = _t('Âm lịch: tháng {m}, năm {y}', { m: lm(la) + (la.m !== lb.m || la.leap !== lb.leap ? ' – ' + lm(lb) : ''), y: Lunar.yearName(lb.y) });
    let g = DOW.slice(1).concat(DOW[0]).map(d => `<span class="dw">${d}</span>`).join('');
    const start = monday(mview), selWk = key(monday(parse(sel))), sameMonth = sel.slice(0, 7) === key(mview).slice(0, 7);
    for (let i = 0; i < 42; i++) {
      const d = add(start, i), k = key(d), ts = onDay(k), lu = Lunar.info(d);
      const cls = ['tk-cell', sameMonth && key(monday(d)) === selWk && 'wk', d.getMonth() !== mview.getMonth() && 'out', k === today && 'today', k === sel && 'sel', inR.has(k) && 'rng', lu.off && 'off', lu.holiday && 'hol', (lu.d === 1 || lu.d === 15) && 'l1'].filter(Boolean).join(' ');
      // Một vạch ngắn dưới ngày: còn việc = vạch màu nhấn, xong hết = vạch mờ (số việc xem ở chú thích khi rê chuột)
      const cnt = !ts.length ? '' : `<span class="tk-mark${ts.some(t => !t.done) ? '' : ' ok'}"></span>`;
      const tip = `${F.full(d)}${showLunar ? '\n' + _t('Âm lịch {x}', { x: lu.full }) : ''}${lu.holiday ? '\n' + lu.holiday : ''}${ts.length ? '\n' + _t('{a} việc chưa xong / {b}', { a: ts.filter(t => !t.done).length, b: ts.length }) : ''}`;
      g += `<button class="${cls}" data-day="${k}" title="${esc(tip)}"><span class="n">${d.getDate()}</span><span class="lu">${lu.label}</span>${cnt}</button>`;
    }
    grid.innerHTML = g;
    // Tóm tắt
    const left = k => tasks.filter(t => t.date === k && !t.done).length;
    const wk = [0, 1, 2, 3, 4, 5, 6].map(i => key(add(monday(parse(today)), i))), wt = tasks.filter(t => wk.includes(t.date));
    $('.tk-sum').innerHTML = `<div>${_t('Hôm nay còn <b>{n}</b> việc', { n: left(today) })}</div><div>${_t('Ngày mai có <b>{n}</b> việc', { n: tasks.filter(t => t.date === key(add(parse(today), 1))).length })}</div><div>${_t('Tuần này xong <b>{n}</b> việc', { n: wt.filter(t => t.done).length + '/' + wt.length })}</div>`;
    // Tiêu đề + chế độ
    paintHead();
    host.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    addIn.placeholder = _t('Thêm việc cho {d}…  (vd: 14:00 Họp nhóm · 9h-11h Học AWS · !Việc gấp)', { d: dayLabel(sel) });
    if (gridOn()) return renderMonth();
    // Danh sách
    let html = '';
    for (const k of r) {
      const ts = onDay(k);
      if (mode === 'month' && !ts.length) continue;
      const d = parse(k), done = ts.filter(t => t.done).length, lu = Lunar.info(d);
      html += `<section class="tk-day${k === sel && mode !== 'day' ? ' sel' : ''}${k === today ? ' today' : ''}" data-day="${k}">`;
      if (mode !== 'day') html += `<div class="tk-dh" data-pick="${k}"><b>${DOWL[d.getDay()]}</b><span class="dt">${dm(d)}</span><span class="lu" title="${esc(_t('Âm lịch {x}', { x: lu.full }))}">${esc(_t('{x} ÂL', { x: lu.short }))}</span>${k === today ? `<em>${_t('Hôm nay')}</em>` : ''}${lu.holiday ? `<em class="hol">${esc(lu.holiday)}</em>` : ''}<span class="cnt">${ts.length ? `${done}/${ts.length}` : ''}</span></div>`;
      html += ts.map(t => rowHtml(t)).join('') || (mode === 'week' ? `<div class="tk-none">${_t('Trống')}</div>` : '');
      html += '</section>';
    }
    if (!html || (mode === 'day' && !onDay(sel).length)) html = `<div class="tk-empty">${mode === 'month' ? _t('Tháng này chưa có việc nào.') : _t('Chưa có việc nào cho {d}.', { d: dayLabel(sel) })}<br><span>${_t('Gõ vào ô phía trên rồi nhấn Enter để thêm.')}</span></div>` + (mode === 'day' ? '' : html);
    list.innerHTML = lateHtml() + html;
  }
  function paintHead() {
    const h = heading();
    $('.tk-head h1').textContent = h.h;
    $('.tk-sub').textContent = h.s;
  }

  // ---------- Lưới tháng ----------
  const HEAD_H = 30, CHIP_H = 22, MIN_ROW = 78;
  let fit = 3;
  function renderMonth() {
    const first = parse(sel.slice(0, 8) + '01'), start = monday(first);
    const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const weeks = Math.ceil((Math.round((first - start) / 864e5) + days) / 7);
    const rowH = Math.max(MIN_ROW, (list.clientHeight - 48) / weeks);
    fit = Math.max(1, Math.floor((rowH - HEAD_H - 4) / CHIP_H));
    const typed = list.querySelector('.tk-mcin')?.value || '';
    let h = DOW.slice(1).concat(DOW[0]).map(d => `<span class="dw">${d}</span>`).join('');
    for (let i = 0; i < weeks * 7; i++) h += cellHtml(key(add(start, i)), first.getMonth());
    drawing = true;
    list.innerHTML = `<div class="tk-mgrid" style="grid-template-rows:26px repeat(${weeks},minmax(${MIN_ROW}px,1fr))">${h}</div>${openId && byId(openId) ? editHtml(byId(openId)) : ''}`;
    drawing = false;
    if (openId) placeEdit();
    if (addDay) { const i = list.querySelector('.tk-mcin'); if (i) { i.value = typed; i.focus(); } else addDay = null; }
  }
  function cellHtml(k, month) {
    const d = parse(k), lu = Lunar.info(d), ts = onDay(k), adding = k === addDay;
    const slots = fit - (lu.holiday ? 1 : 0) - (adding ? 1 : 0);
    const n = ts.length <= slots ? ts.length : Math.max(0, slots - 1);
    const cls = ['tk-mc', d.getMonth() !== month && 'out', k === today && 'today', k < today && 'past', lu.off && 'off', (lu.d === 1 || lu.d === 15) && 'l1'].filter(Boolean).join(' ');
    return `<div class="${cls}" data-day="${k}"><div class="tk-mch"><button class="tk-mn" data-go="${k}" title="${esc(F.full(d))}">${d.getDate()}</button><span class="lu" title="${esc(_t('Âm lịch {x}', { x: lu.full }))}">${lu.label}</span></div>` +
      (lu.holiday ? `<div class="tk-mh" title="${esc(lu.holiday)}">${esc(lu.holiday)}</div>` : '') +
      ts.slice(0, n).map(chipHtml).join('') +
      (ts.length > n ? `<button class="tk-mmore" data-go="${k}">${_t('+{n} việc', { n: ts.length - n })}</button>` : '') +
      (adding ? `<input class="tk-mcin" placeholder="${_t('Gõ việc rồi Enter')}" autocomplete="off" spellcheck="false">` : '') + '</div>';
  }
  function chipHtml(t) {
    const tip = `${t.start ? t.start + (t.end ? '–' + t.end : '') + '  ' : ''}${t.title}\n${_t('Bấm để tick, chuột phải để sửa')}`;
    return `<div class="tk-chip${t.done ? ' done' : ''}${t.id === openId ? ' open' : ''}" data-id="${t.id}" draggable="true" style="--c:${colorOf(t.color)}" title="${esc(tip)}"><i></i>${t.start ? `<b>${t.start}</b>` : ''}<span class="tk-tt">${esc(t.title)}</span>${t.imp ? '<em>!</em>' : ''}</div>`;
  }
  // Chỉ vẽ lại một ô: các ô khác giữ nguyên nên cú bấm đang dở sang ô bên vẫn ăn
  function refreshCell(k) {
    const c = list.querySelector(`.tk-mc[data-day="${k}"]`);
    if (!c) return;
    drawing = true;
    c.outerHTML = cellHtml(k, parse(sel).getMonth());
    drawing = false;
    paintHead();
  }
  function openAdd(k) {
    closeAdd(true); // ô đang gõ dở ở ngày khác: lưu lại trước khi chuyển, không bao giờ để mất chữ
    addDay = k;
    refreshCell(k);
    list.querySelector('.tk-mcin')?.focus();
  }
  function closeAdd(save) {
    const k = addDay, i = list.querySelector('.tk-mcin');
    if (!k) return;
    if (save && i && i.value.trim()) pushTask(i.value, k);
    addDay = null;
    refreshCell(k);
  }
  // Khung sửa nổi cạnh việc đang chọn, không tràn khỏi lưới
  function placeEdit() {
    const box = list.querySelector('.tk-edit'), chip = list.querySelector(`.tk-chip[data-id="${openId}"]`) || list.querySelector(`.tk-mc[data-day="${byId(openId).date}"]`);
    if (!box) return;
    const L = list.getBoundingClientRect(), c = (chip || list).getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight;
    const below = c.bottom - L.top + 6, y = below + h < list.clientHeight - 8 ? below : Math.max(8, c.top - L.top - h - 6);
    box.style.left = Math.max(8, Math.min(c.left - L.left, list.clientWidth - w - 8)) + 'px';
    box.style.top = y + list.scrollTop + 'px';
  }
  const goDay = k => { mode = 'day'; localStorage.setItem('np_tmode', 'day'); select(k); fadeList(); };

  const late = () => tasks.filter(t => t.date < today && (!t.done || lateDone.has(t.id))).sort((a, b) => b.date.localeCompare(a.date) || order(a, b));
  function lateHtml() {
    if (mode !== 'day' || sel !== today) return '';
    const l = late(), left = l.filter(t => !t.done).length;
    if (!l.length) return '';
    const show = lateAll ? l : l.filter((t, i) => i < LATE_MAX || t.id === openId);
    return `<section class="tk-late"><div class="tk-lh"><b>${_t('Chưa xong từ trước')}</b><span class="cnt">${left}</span>${left ? `<button data-late="move" title="${_t('Chuyển mọi việc còn dở sang hôm nay (Ctrl+Z để hoàn tác)')}">${_t('Dời hết sang hôm nay')}</button>` : ''}</div>` +
      show.map(t => rowHtml(t, true)).join('') +
      (show.length < l.length ? `<button class="tk-more" data-late="all">${_t('Xem thêm {n} việc', { n: l.length - show.length })}</button>` : '') + '</section>';
  }
  function moveLate() {
    const l = late().filter(t => !t.done);
    l.forEach(t => { t.date = today; placeEnd(t); });
    commit();
    render();
    fadeList();
    hooks.toast(_t('Đã dời {n} việc sang hôm nay — Ctrl+Z để hoàn tác', { n: l.length }));
  }
  function rowHtml(t, withDay) {
    const time = t.start ? (t.end ? `${t.start}–${t.end}` : t.start) : '';
    let h = `<div class="tk-row${t.done ? ' done' : ''}${t.id === openId ? ' open' : ''}" data-id="${t.id}" draggable="true" style="--c:${colorOf(t.color)}">` +
      `<button class="tk-chk" title="${t.done ? _t('Bỏ đánh dấu xong') : _t('Đánh dấu đã xong')}">${CHECK}</button>` +
      (time ? `<span class="tk-time">${time}</span>` : '') +
      `<span class="tk-tt">${esc(t.title)}</span>` +
      (t.imp ? `<span class="tk-imp" title="${_t('Quan trọng')}">!</span>` : '') +
      (withDay ? `<span class="tk-when">${cap(dayLabel(t.date))}</span>` : '') +
      `<button class="tk-editbtn" title="${_t('Sửa việc (chuột phải)')}">${PEN}</button></div>`;
    return t.id === openId ? h + editHtml(t) : h;
  }
  function editHtml(t) {
    return `<div class="tk-edit" data-id="${t.id}">
        <input class="tk-e-title" value="${esc(t.title)}" placeholder="${_t('Tên việc')}" autocomplete="off" spellcheck="false">
        <div class="tk-f">
          <label>${_t('Ngày')} <input type="date" class="tk-e-date" value="${t.date}"></label>
          <label>${_t('Từ')} <input type="time" class="tk-e-start" value="${t.start || ''}"></label>
          <label>${_t('Đến')} <input type="time" class="tk-e-end" value="${t.end || ''}"${t.start ? '' : ' disabled'}></label>
        </div>
        <div class="tk-f">
          <span class="tk-sws">${COLORS.map(c => `<button class="tk-sw${(t.color || 'acc') === c[0] ? ' on' : ''}" data-color="${c[0]}" title="${c[2]}" style="--c:${c[1]}"></button>`).join('')}</span>
          <button class="tk-impbtn${t.imp ? ' on' : ''}" title="${_t('Đánh dấu quan trọng')}"><b>!</b> ${_t('Quan trọng')}</button>
          <span class="grow"></span>
          <button class="tk-del" title="${_t('Xóa việc này (Delete)')}">${_t('Xóa')}</button>
          <button class="tk-close primary">${_t('Xong')}</button>
        </div>
      </div>`;
  }

  // ---------- Thao tác ----------
  function select(k, { keepMonth = false } = {}) {
    if (k !== sel) { lateDone.clear(); lateAll = false; }
    const moved = k !== sel && !(mode !== 'day' && range().includes(k));
    sel = k;
    if (!keepMonth) mview = parse(k.slice(0, 8) + '01');
    render();
    if (moved) fadeList();
  }
  function shift(dir) {
    const d = parse(sel);
    if (mode === 'day') return select(key(add(d, dir)));
    if (mode === 'week') return select(key(add(d, 7 * dir)));
    const m = new Date(d.getFullYear(), d.getMonth() + dir, 1);
    select(m.getFullYear() === new Date().getFullYear() && m.getMonth() === new Date().getMonth() ? today : key(m));
  }
  // Đổi chế độ / ngày: danh sách hiện dần lên thay vì đổi cái rụp
  const fadeList = () => Motion.enter(list, { y: 6, scale: 1, duration: 200 });
  function setMode(m) { if (m === mode) return; closeAdd(true); mode = m; openId = null; localStorage.setItem('np_tmode', m); render(); fadeList(); }
  function addTask() {
    const raw = addIn.value;
    if (!raw.trim()) return;
    pushTask(raw, sel);
    addIn.value = '';
    render();
  }
  function pushTask(raw, day) {
    const q = parseQuick(raw);
    tasks.push({ id: uid(), title: q.title, date: day, start: q.start, end: q.end, color: 'acc', imp: q.imp, done: false, created: Date.now() });
    placeEnd(tasks[tasks.length - 1]);
    commit();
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
    hooks.toast(_t('Đã xóa việc — Ctrl+Z để hoàn tác'));
  }
  function moveTo(id, k) {
    const t = byId(id);
    if (!t || t.date === k) return;
    t.date = k;
    placeEnd(t);
    commit();
    render();
    if (!range().includes(k)) hooks.toast(_t('Đã chuyển sang {d}', { d: dayLabel(k) }));
  }
  function toggleOpen(id) {
    closeAdd(true);
    openId = openId === id ? null : id;
    render();
    if (openId) {
      const box = list.querySelector('.tk-edit');
      Motion.enter(box, { y: -6, scale: 0.98, origin: 'top', duration: 220 });
      const i = box.querySelector('.tk-e-title'); i.focus(); i.select();
    }
  }

  host.addEventListener('click', e => {
    const a = e.target.closest('[data-a]');
    if (a) {
      const k = a.dataset.a;
      if (k === 'mprev' || k === 'mnext') { mview = new Date(mview.getFullYear(), mview.getMonth() + (k === 'mnext' ? 1 : -1), 1); render(); }
      else if (k === 'prev' || k === 'next') shift(k === 'next' ? 1 : -1);
      else if (k === 'today') select(today);
      else if (k === 'lunar') { showLunar = !showLunar; localStorage.setItem('np_lunar', showLunar ? '1' : '0'); render(); count(); }
      return;
    }
    const lt = e.target.closest('[data-late]');
    if (lt) { if (lt.dataset.late === 'move') moveLate(); else { lateAll = true; render(); } return; }
    const go = e.target.closest('[data-go]');
    if (go) { closeAdd(true); openId = null; return goDay(go.dataset.go); }
    if (gridOn() && openId && !e.target.closest('.tk-edit')) { openId = null; if (!e.target.closest('[data-m]')) return render(); }
    const m = e.target.closest('[data-m]');
    if (m) return setMode(m.dataset.m);
    const cell = e.target.closest('.tk-cell');
    if (cell) return select(cell.dataset.day, { keepMonth: parse(cell.dataset.day).getMonth() === mview.getMonth() });
    const pick = e.target.closest('[data-pick]');
    if (pick) { sel = pick.dataset.pick; render(); addIn.focus(); return; }
    const row = e.target.closest('.tk-row,.tk-chip');
    // Bấm bất kỳ đâu trên dòng = tick / bỏ tick; nút bút chì (hoặc chuột phải) mới mở khung sửa
    if (row) {
      if (e.target.closest('.tk-editbtn')) return toggleOpen(row.dataset.id);
      const t = byId(row.dataset.id);
      if (row.closest('.tk-late')) lateDone.add(t.id);
      update(t.id, { done: !t.done, doneAt: t.done ? null : Date.now() });
      if (t.done) Motion.pop(list.querySelector(`:is(.tk-row,.tk-chip)[data-id="${t.id}"] :is(.tk-chk,i)`));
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
      return;
    }
    // Lưới tháng: bấm chỗ trống trong một ngày để gõ việc ngay tại đó
    const mc = e.target.closest('.tk-mc');
    if (mc && !e.target.closest('.tk-mcin')) openAdd(mc.dataset.day);
  });
  host.addEventListener('contextmenu', e => {
    const row = e.target.closest('.tk-row,.tk-chip');
    if (!row) return;
    e.preventDefault();
    if (openId !== row.dataset.id) toggleOpen(row.dataset.id);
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
    const tt = list.querySelector(`:is(.tk-row,.tk-chip)[data-id="${id}"] .tk-tt`);
    if (tt) tt.textContent = t.title;
  });
  host.addEventListener('change', e => {
    const ed = e.target.closest('.tk-edit');
    if (!ed) return;
    const id = ed.dataset.id, t = byId(id), c = e.target.classList;
    if (!t) return;
    if (c.contains('tk-e-title')) { if (!t.title.trim()) t.title = _t('Không tên'); commit(); }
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
    if (e.target.classList.contains('tk-mcin')) {
      if (e.key === 'Enter') { e.preventDefault(); const k = addDay; closeAdd(true); openAdd(k); }
      else if (e.key === 'Escape') { e.preventDefault(); closeAdd(false); }
      return;
    }
    if (e.target.classList.contains('tk-e-title') && (e.key === 'Enter' || e.key === 'Escape')) {
      e.preventDefault();
      e.target.dispatchEvent(new Event('change', { bubbles: true }));
      openId = null;
      render();
    }
  });

  // Bấm ra ngoài ô gõ nhanh: có chữ thì lưu luôn (chuyển sang cửa sổ khác thì cứ để nguyên)
  host.addEventListener('focusout', e => {
    if (!drawing && e.target.classList.contains('tk-mcin') && document.hasFocus()) closeAdd(true);
  });

  // Kéo một việc thả vào ngày khác (trên lịch nhỏ hoặc trong danh sách)
  let dragId = null;
  host.addEventListener('dragstart', e => {
    const row = e.target.closest && e.target.closest('.tk-row,.tk-chip');
    if (!row) return;
    dragId = row.dataset.id;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', byId(dragId)?.title || '');
  });
  const dropTarget = e => e.target.closest && e.target.closest('.tk-cell,.tk-day,.tk-mc');
  // Thả lên một việc khác trong danh sách / ô tháng: chen vào trước hoặc sau việc đó (nửa trên / nửa dưới).
  // Mục "Chưa xong từ trước" gồm nhiều ngày nên không xếp ở đó
  function rowSlot(e) {
    const r = e.target.closest && e.target.closest('.tk-row,.tk-chip');
    if (!r || r.closest('.tk-late')) return null;
    const t = byId(r.dataset.id);
    if (!t) return null;
    const b = r.getBoundingClientRect(), after = e.clientY > b.top + b.height / 2;
    return { r, day: t.date, after, id: t.id };
  }
  const clearDrop = () => host.querySelectorAll('.drop,.drop-b,.drop-a').forEach(x => x.classList.remove('drop', 'drop-b', 'drop-a'));
  host.addEventListener('dragover', e => {
    if (!dragId) return;
    const s = rowSlot(e), t = dropTarget(e);
    if (!s && !t) return;
    e.preventDefault();
    clearDrop();
    if (s) { if (s.id !== dragId) s.r.classList.add(s.after ? 'drop-a' : 'drop-b'); if (s.day !== byId(dragId)?.date && t) t.classList.add('drop'); }
    else t.classList.add('drop');
  });
  host.addEventListener('dragleave', e => { if (!host.contains(e.relatedTarget)) clearDrop(); });
  host.addEventListener('drop', e => {
    if (!dragId) return;
    const s = rowSlot(e), t = dropTarget(e);
    if (!s && !t) return;
    e.preventDefault();
    clearDrop();
    if (s) {
      if (s.id === dragId) return;
      // "sau việc X" = "trước việc kế tiếp X" trong danh sách ngày đó (bỏ qua chính việc đang kéo)
      const l = onDay(s.day).filter(x => x.id !== dragId), i = l.findIndex(x => x.id === s.id);
      reorder(dragId, s.day, s.after ? l[i + 1]?.id || null : s.id);
    } else moveTo(dragId, t.dataset.day);
  });
  host.addEventListener('dragend', () => { dragId = null; clearDrop(); });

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
    else if (k === 'n') { e.preventDefault(); gridOn() ? openAdd(sel) : addIn.focus(); }
    else if (k === 'delete' && openId) { e.preventDefault(); removeTask(openId); }
    else if (k === 'escape' && openId) { openId = null; render(); }
  });

  // Khung hẹp (cửa sổ nhỏ): lịch lên trên và chỉ còn tuần đang chọn, danh sách chiếm trọn bề ngang
  new ResizeObserver(([e]) => {
    if (!e.contentRect.width) return;
    const was = host.classList.contains('narrow'), now = e.contentRect.width < 700;
    host.classList.toggle('narrow', now);
    if (mode === 'month' && (was !== now || !now)) render();
  }).observe(host);

  // Qua nửa đêm thì cập nhật "hôm nay"
  setInterval(() => { if (key(new Date()) !== today) { const was = sel === today; today = key(new Date()); if (was) sel = today; render(); count(); } }, 30000);

  return {
    async init() {
      try { const l = await hooks.load(); tasks = Array.isArray(l) ? l : []; } catch { tasks = []; }
      hist = [JSON.stringify(tasks)]; hi = 0;
      count();
    },
    show() { lateDone.clear(); lateAll = false; render(); addIn.focus(); },
    // Cho thẻ "Hôm nay" ở thanh bên: việc của hôm nay (kèm màu), và nhảy về hôm nay
    today: () => tasks.filter(t => t.date === key(new Date())).map(t => ({ ...t, c: colorOf(t.color) })),
    goToday() { today = key(new Date()); sel = today; mview = parse(today.slice(0, 8) + '01'); },
    get lunar() { return showLunar; },
    flush() { closeAdd(true); return saveT ? flush() : Promise.resolve(); }
  };
}
