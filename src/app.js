// ---------- Tiện ích dùng chung ----------
const $ = s => document.querySelector(s);
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase(); }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
I18N.applyStatic(document.body);

const ICONS = {
  pen: 'M12 20h9 M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z',
  page: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z M14 3v5h5 M9 13h6 M9 17h4',
  board: 'M4 4h16v16H4z M8 15c2-4 4-6 6-3s2 2 3 0',
  plus: 'M12 5v14 M5 12h14',
  more: 'M5 12h.01 M12 12h.01 M19 12h.01',
  chevR: 'M9 6l6 6-6 6',
  chevD: 'M6 9l6 6 6-6',
  search: 'M11 4a7 7 0 1 0 .01 0 M20 20l-4-4',
  sidebar: 'M4 4h16v16H4z M9 4v16',
  lock: 'M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  unlock: 'M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 6.8-1.2',
  pin: 'M12 17v5 M9 10.8V4h6v6.8l2.5 3.7h-11z',
  toc: 'M4 6h16 M8 12h12 M8 18h12 M4 12h.01 M4 18h.01',
  download: 'M12 3v12 M7 10l5 5 5-5 M5 21h14',
  trash: 'M3 6h18 M8 6V4h8v2 M19 6l-1 14H6L5 6 M10 11v5 M14 11v5',
  folder: 'M3 6.5V18a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V8.5a1 1 0 0 0-1-1h-8l-2-2H4a1 1 0 0 0-1 1z',
  palette: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.7 1.5-1.5 0-.4-.2-.8-.4-1.1-.3-.3-.4-.6-.4-1.1 0-.8.7-1.5 1.5-1.5H16a5 5 0 0 0 5-5c0-4.4-4-7.8-9-7.8Z M7.5 10.5h.01 M12 7.5h.01 M16.5 10.5h.01',
  list: 'M10 6h11 M10 12h11 M10 18h11 M3.5 6h3 M3.5 12h3 M3.5 18h3',
  olist: 'M10 6h11 M10 12h11 M10 18h11 M4 4.5l1.5-1V9 M3.5 14.5c.3-1 2.8-1 2.8.5 0 1-2.8 2-2.8 3.5h3',
  check: 'M4 4h16v16H4z M8 12l3 3 5-6',
  tick: 'M5 12.5l4.5 4.5L19 7.5',
  update: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16V8 M8.5 11.5L12 8l3.5 3.5',
  indent: 'M3 5h18 M11 10h10 M11 15h10 M3 20h18 M3 9l4 3.5-4 3.5',
  alignLeft: 'M3 6h18 M3 10.5h12 M3 15h18 M3 19.5h12',
  alignCenter: 'M3 6h18 M6 10.5h12 M3 15h18 M6 19.5h12',
  alignRight: 'M3 6h18 M9 10.5h12 M3 15h18 M9 19.5h12',
  alignJustify: 'M3 6h18 M3 10.5h18 M3 15h18 M3 19.5h18',
  outdent: 'M3 5h18 M11 10h10 M11 15h10 M3 20h18 M7 9l-4 3.5 4 3.5',
  link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7 M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
  image: 'M3 5h18v14H3z M3 16l5-5 5 5 3-3 5 5 M15.5 8.5a1.5 1.5 0 1 0 .01 0',
  table: 'M3 4h18v16H3z M3 10h18 M3 15h18 M9 10v10 M15 10v10',
  hr: 'M3 12h18',
  eraseFmt: 'M4 7V4h16v3 M5 20h6 M13 4 8 20 M15 15l5 5 M20 15l-5 5',
  undo: 'M9 14 4 9l5-5 M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
  redo: 'M15 14l5-5-5-5 M20 9H9.5a5.5 5.5 0 0 0 0 11H13',
  code: 'M16 18l6-6-6-6 M8 6l-6 6 6 6',
  quote: 'M6 17h3l2-4V7H5v6h3z M14 17h3l2-4V7h-6v6h3z',
  marker: 'M9 11l-6 6v3h9l3-3 M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4',
  rowAdd: 'M12 5v14 M5 12h14',
  colAdd: 'M12 5v14 M5 12h14',
  open: 'M15 3h6v6 M10 14 21 3 M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6',
  copy: 'M9 9h11v11H9z M5 15H4V4h11v1',
  cursor: 'M5 3l14 7.5-6.5 1.8L10.5 19z',
  hand: 'M18 11V6a2 2 0 0 0-4 0v5 M14 10V4a2 2 0 0 0-4 0v6 M10 10.5V6a2 2 0 0 0-4 0v8 M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.4l-3.6-3.6a2 2 0 0 1 2.8-2.8L7 15',
  eraser: 'M7 21l-4.3-4.3a1 1 0 0 1 0-1.4l10-10a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L13 21 M22 21H7 M5 11l9 9',
  square: 'M4 5h16v14H4z',
  roundsq: 'M8 5h8a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4z',
  circle: 'M12 4a8 8 0 1 0 .01 0',
  tri: 'M12 4l9 16H3z',
  diamond: 'M12 2.5l9.5 9.5-9.5 9.5L2.5 12z',
  arrow: 'M5 19L19 5 M10 5h9v9',
  sticky: 'M4 4h16v10l-6 6H4z M14 20v-6h6',
  minus: 'M5 12h14',
  front: 'M12 19V6 M6 11l6-6 6 6 M5 3h14',
  back: 'M12 5v13 M6 13l6 6 6-6 M5 21h14',
  dash: 'M3 12h4 M10 12h4 M17 12h4',
  ahNone: 'M4 12h16',
  ahEnd: 'M4 12h15 M14 7l5 5-5 5',
  ahBoth: 'M5 12h14 M14 7l5 5-5 5 M10 7l-5 5 5 5',
  x: 'M6 6l12 12 M18 6L6 18',
  split: 'M4 5h16v14H4z M12 5v14',
  map: 'M3 6.5l6-3 6 3 6-3v14l-6 3-6-3-6 3z M9 3.5v14 M15 6.5v14',
  dots: 'M6 6h.01 M12 6h.01 M18 6h.01 M6 12h.01 M12 12h.01 M18 12h.01 M6 18h.01 M12 18h.01 M18 18h.01',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9.4 9.2a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.3-2.6 3.9 M12 17.2h.01',
  calendar: 'M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z M4 10h16 M8 3v4 M16 3v4 M8 14h2 M14 14h2 M8 17.5h2'
};
const GLYPH = { h1: 'H1', h2: 'H2', h3: 'H3', text: 'T' };
function icon(n) {
  if (GLYPH[n]) return `<span class="gl">${GLYPH[n]}</span>`;
  return `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n === 'more' ? 3 : n === 'dots' ? 2.6 : 1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[n] || ''}"/></svg>`;
}
document.querySelectorAll('[data-i]').forEach(e => e.insertAdjacentHTML('afterbegin', icon(e.dataset.i)));

const ls = {
  get(k, d) { try { const v = localStorage.getItem('np_' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('np_' + k, JSON.stringify(v)); } catch {} }
};

// Khi mở index.html bằng trình duyệt thường (không qua Electron): lưu tạm vào localStorage
const db = window.store || {
  list: async () => Object.values(ls.get('pages', {})),
  load: async id => ({ meta: ls.get('pages', {})[id], content: ls.get('c_' + id, '') }),
  save: async (m, c) => { const p = ls.get('pages', {}); p[m.id] = m; ls.set('pages', p); if (c !== undefined) ls.set('c_' + m.id, c); },
  remove: async ids => { const p = ls.get('pages', {}); [].concat(ids).forEach(id => { delete p[id]; localStorage.removeItem('np_c_' + id); }); ls.set('pages', p); },
  getTasks: async () => ls.get('tasks', []),
  setTasks: async l => ls.set('tasks', l),
  getSettings: async () => ls.get('settings', {}),
  setSettings: async s => ls.set('settings', { ...ls.get('settings', {}), ...s }),
  exportFile: async ({ name, ext, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data])); a.download = name + '.' + ext; a.click(); return true; },
  openDir: async () => {},
  openLink: async () => false,
  reload: async () => location.reload(),
  onFlush: () => {}
};

// ---------- Hộp thoại, popover, thông báo ----------
const modal = $('#modal'), mBtns = $('#mBtns'), mBody = $('#mBody');
function ask({ msg, html = '', buttons = [[_t('Hủy'), null], [_t('Đồng ý'), true, 'primary']] }) {
  return new Promise(res => {
    $('#mMsg').textContent = msg;
    mBody.innerHTML = html;
    mBtns.innerHTML = buttons.map((b, i) => `<button data-k="${i}" class="${b[2] || ''}">${esc(b[0])}</button>`).join('');
    modal.hidden = false;
    Motion.enter(modal, { y: 0, scale: 1, duration: 200 });
    Motion.enter(modal.querySelector('.box'), { y: 10, scale: 0.96, duration: 260, fade: false });
    (mBody.querySelector('input') || mBtns.lastElementChild).focus();
    const pick = e => { const b = e.target.closest('[data-pick]'); if (b && mBody.contains(b)) done(b.dataset.pick); };
    mBody.addEventListener('click', pick);
    const done = v => {
      mBody.removeEventListener('click', pick);
      const f = {};
      mBody.querySelectorAll('input[name]').forEach(i => (f[i.name] = i.value));
      Motion.leave(modal, { inner: '.box', y: 6, scale: 0.97, duration: 150 });
      modal.hidden = true;
      document.removeEventListener('keydown', key, true);
      res(v == null ? null : { v, f });
    };
    const key = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(null); }
      else if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); done(buttons[buttons.length - 1][1]); }
    };
    document.addEventListener('keydown', key, true);
    mBtns.onclick = e => { const b = e.target.closest('[data-k]'); if (b) done(buttons[b.dataset.k][1]); };
    modal.onmousedown = e => { if (e.target === modal) done(null); };
  });
}
const pop = $('#pop');
let popClose = null;
function showPop(anchor, html, { up = false, align = 'left', onClose } = {}) {
  hidePop();
  pop.onclick = pop.onmousedown = null;
  pop.innerHTML = html;
  pop.hidden = false;
  const r = anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : anchor;
  const w = pop.offsetWidth, h = pop.offsetHeight;
  let left = align === 'right' ? r.right - w : r.left;
  let top = up ? r.top - h - 6 : r.bottom + 6;
  if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 6);
  if (top < 8) top = 8;
  pop.style.left = Math.max(8, Math.min(left, innerWidth - w - 8)) + 'px';
  pop.style.top = top + 'px';
  popClose = onClose || null;
  // Mọc ra từ phía nút đã bấm: ở dưới nút thì trượt xuống, ở trên thì trượt lên
  const above = top + h <= r.top + 1;
  pop.dataset.dir = above ? 'up' : 'down';
  Motion.enter(pop, { y: above ? 6 : -6, scale: 0.96, origin: `${align === 'right' ? 'right' : 'left'} ${above ? 'bottom' : 'top'}` });
}
function hidePop() {
  if (pop.hidden) return;
  Motion.leave(pop, { y: pop.dataset.dir === 'up' ? 6 : -6, scale: 0.96 });
  pop.hidden = true; pop.innerHTML = ''; popClose?.(); popClose = null;
}
document.addEventListener('mousedown', e => { if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('[data-pop],#more,.ra')) hidePop(); }, true);
function menu(anchor, items, opt) {
  showPop(anchor, `<div class="menu">${items.map((it, i) => (it === '-' ? '<div class="sep"></div>' : `<button data-k="${i}" class="${it.danger ? 'dz' : ''}">${icon(it.i)}${esc(it.t)}</button>`)).join('')}</div>`, opt);
  pop.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; hidePop(); items[b.dataset.k].run(); };
}
let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  if (t.hidden) { t.hidden = false; Motion.enter(t, { y: 14, scale: 0.96, duration: 260 }); }
  else Motion.pop(t);
  clearTimeout(toastT);
  toastT = setTimeout(() => { Motion.leave(t, { y: 14, scale: 0.96, duration: 200 }); t.hidden = true; }, 2600);
}
// Đổi khung chính (trang, bảng vẽ, việc cần làm, màn hình trống): hiện dần lên, trượt rất nhẹ
const showView = el => Motion.enter(el, { y: 8, scale: 1, duration: 240 });

// ---------- Dữ liệu trang ----------
let pages = {};
// cur: trang đang thao tác. Màn hình có hai ngăn (P[0], P[1]), mỗi ngăn có đủ khung ghi chú và khung bảng vẽ riêng.
// Nội dung, cờ chưa lưu, hẹn giờ lưu luôn đi theo ngăn, không theo cur.
let cur = null;
const kindOf = p => (p.type === 'board' ? 'board' : 'text');
const expanded = new Set(ls.get('exp', []));
const saveExp = () => ls.set('exp', [...expanded]);
// Trang ghi chú chưa đặt tên thì lấy dòng chữ đầu tiên làm tên hiển thị
const firstLine = p => (kindOf(p) === 'text' && /[^\s\u200b].*/.exec(p.text || '')?.[0].replace(/\u200b/g, '').trim().slice(0, 80)) || '';
const titleOf = p => (p && (p.title || firstLine(p))) || _t('Không tiêu đề');
const parentOf = p => (p.parent && pages[p.parent] ? p.parent : null);
const kids = pid => Object.values(pages).filter(p => parentOf(p) === (pid || null)).sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.created - b.created);
function ancestors(p) { const a = []; let x = p && pages[parentOf(p)]; while (x && a.length < 50) { a.unshift(x); x = pages[parentOf(x)]; } return a; }
function descendants(id) { return [id, ...kids(id).flatMap(k => descendants(k.id))]; }

const nav = $('#nav');
const isBoard = () => cur && cur.type === 'board';
// Ngăn thứ hai là bản sao của ngăn đầu, id thêm số 2
{
  const el = $('#pane').cloneNode(true);
  el.id += '2';
  el.querySelectorAll('[id]').forEach(x => { x.id += '2'; });
  $('#panes').append(el);
}
const P = ['', '2'].map(n => {
  const g = id => $('#' + id + n);
  const p = { el: g('pane'), scroller: g('scroller'), editor: g('editor'), toc: g('toc'), boardWrap: g('boardWrap'), bTitle: g('bTitle'), page: null, dirty: false, t: 0, heads: [], tocOn: -1 };
  p.ed = createEditor(p.editor, {
    onChange: () => changed(p, 'text'),
    onSelection: () => { if (p === T) syncToolbar(); },
    onImage: img => { if (p === T) showImgBar(img); },
    openPage: (id, o) => open(id, o),
    openLink: async u => { if (!(await db.openLink(u).catch(() => false))) toast(_t('Không mở được liên kết này')); },
    newSubpage: async type => { if (!isText(p)) return null; const m = await newPage(p.page.id, { go: false, type }); return { id: m.id, title: '' }; },
    pickImage,
    saveAsset: d => saveAsset(d),
    ask,
    pageTitle: id => (pages[id] ? titleOf(pages[id]) : null),
    jumpTo: h => jumpTo(p, h)
  });
  p.bd = createBoard(g('boardView'), {
    onChange: () => changed(p, 'board'),
    active: () => isBoard() && p.page === cur && modal.hidden,
    pickImage,
    saveAsset: d => saveAsset(d),
    toast
  });
  return p;
});
const titleIn = $('#title');   // tên trang ghi chú đang dùng, ở thanh trên cùng
const isText = p => !!p.page && kindOf(p.page) === 'text';
const isDraw = p => !!p.page && kindOf(p.page) === 'board';
const isSplit = () => P.every(p => p.page);
let A = P[0];   // ngăn đang dùng
let T = P[0];   // ngăn ghi chú mà thanh công cụ tác động: ngăn đang dùng, hoặc ngăn kia nếu ngăn đang dùng là bảng vẽ
const finishEdits = () => P.forEach(p => p.bd.finishEdit());
// Vừa chép chữ ở ghi chú thì Ctrl+V ở bảng vẽ phải dán chữ đó, không dán lại hình đã chép trước
for (const t of ['copy', 'cut']) document.addEventListener(t, () => { bdClip = null; });

const tasksWrap = $('#tasksWrap');
const tk = createTasks(tasksWrap, {
  load: () => db.getTasks(),
  save: list => db.setTasks(list),
  active: () => !tasksWrap.hidden && modal.hidden,
  toast,
  onCount: n => { const b = $('#tasksBadge'); b.hidden = !n; b.textContent = n; b.title = _t('Hôm nay còn {n} việc', { n }); renderToday(); }
});

// ---------- Thẻ "Hôm nay" ở thanh bên: lời chào, ngày dương/âm, việc sắp tới, tiến độ ----------
const todayEl = $('#today');
function renderToday() {
  if (!todayEl || typeof tk === 'undefined') return;
  const d = new Date(), F = I18N.fmt;
  const name = Profile.get().name?.trim();
  const list = tk.today ? tk.today() : [];
  const done = list.filter(t => t.done).length;
  const now = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const open = list.filter(t => !t.done).sort((a, b) => (a.start || '99') < (b.start || '99') ? -1 : 1);
  // Việc tiếp theo: việc có giờ sắp tới > việc đang diễn ra/quá giờ > việc không có giờ
  const next = open.find(t => t.start && (t.end || t.start) >= now) || open.find(t => t.start) || open[0];
  const lu = Lunar.info(d);
  let nx;
  if (next) nx = `<span class="td-next" style="--c:${next.c}"><i></i>${next.start ? `<b>${next.start}</b>` : ''}<span>${esc(next.title)}</span>${next.imp ? '<em>!</em>' : ''}</span>`;
  else if (list.length) nx = `<span class="td-next td-ok">${icon('tick')}<span>${_t('Xong hết việc hôm nay rồi!')}</span></span>`;
  else nx = `<span class="td-next td-none">${icon('plus')}<span>${_t('Hôm nay chưa có việc nào')}</span></span>`;
  todayEl.innerHTML =
    `<span class="td-hi">${esc(name ? `${Profile.greeting()}, ${name}` : Profile.greeting())}</span>` +
    `<span class="td-date">${esc(F.full(d))}${tk.lunar ? `<span class="td-lu">${esc(_t('{x} ÂL', { x: lu.short }))}</span>` : ''}</span>` +
    (lu.holiday ? `<span class="td-hol">${esc(lu.holiday)}</span>` : '') + nx +
    (list.length ? `<span class="td-prog"><span class="td-bar"><i style="width:${Math.round(done / list.length * 100)}%"></i></span><small>${_t('{a}/{b} việc đã xong', { a: done, b: list.length })}</small></span>` : '');
  todayEl.hidden = false;
}
todayEl.onclick = () => { tk.goToday(); openTasks(); };
setInterval(renderToday, 60000);
async function openTasks() {
  finishEdits();
  await saveNow();
  if (cur) back = isSplit() ? pairIds() : null;   // bấm lại một trong hai trang thì mở lại cả cặp
  clearSlots();
  $('#empty').hidden = $('#acts').hidden = true;
  layoutPanes();
  if (tasksWrap.hidden) { tasksWrap.hidden = false; showView(tasksWrap); }
  $('#tasksBtn').classList.add('on');
  $('#crumbs').innerHTML = `<span class="crumb-static">${_t('Việc cần làm')}</span>`;
  setStatus('');
  hideBars();
  renderNav();
  ls.set('last', '@tasks');
  tk.show();
}
const leaveTasks = () => { tasksWrap.hidden = true; $('#tasksBtn').classList.remove('on'); };
$('#tasksBtn').onclick = openTasks;

function setStatus(s) { $('#status').textContent = s; }
function changed(p, k) {
  if (!p.page || kindOf(p.page) !== k) return;   // hẹn giờ của trang cũ, ngăn đã chuyển sang trang khác loại
  p.dirty = true;
  setStatus(_t('Đang lưu…'));
  clearTimeout(p.t);
  p.t = setTimeout(() => saveSlot(p), 700);
  if (k === 'board') { notePeek(); return; }
  clearTimeout(p.w);
  p.w = setTimeout(() => { updateWords(); renderToc(p); }, 300);
  requestAnimationFrame(refreshImg);
}
// Nội dung được lấy ngay khi gọi (trước await đầu tiên), nên gọi xong có thể nạp trang khác vào ngăn
async function saveSlot(p) {
  const m = p.page;
  clearTimeout(p.t);
  if (!m || !p.dirty) return;
  p.dirty = false;
  const board = kindOf(m) === 'board';
  const was = titleOf(m);
  m.title = (board ? p.bTitle.value : m.title || '').trim();
  m.updated = Date.now();
  m.text = (board ? p.bd : p.ed).text().slice(0, 20000);
  if (titleOf(m) !== was) nameChanged();   // trang chưa đặt tên: dòng đầu tiên vừa đổi
  const content = board ? p.bd.serialize() : p.ed.html();
  try { await db.save(m, content); if (m === p.page && !P.some(x => x.dirty)) setStatus(_t('Đã lưu')); }
  catch (e) { if (m === p.page) p.dirty = true; setStatus(_t('Lỗi khi lưu!')); toast(_t('Không lưu được: {e}', { e: e.message })); }
}
const saveNow = () => Promise.all(P.map(saveSlot));
const saveMeta = m => db.save(m).catch(e => toast(_t('Không lưu được: {e}', { e: e.message })));
function updateWords() {
  const n = isText(T) ? (T.ed.text().match(/[\p{L}\p{N}]+/gu) || []).length : 0;
  $('#words').textContent = n ? _t('{n} từ', { n }) : '';
}

// ---------- Mục lục: các tiêu đề H1–H3 của trang, ở bên phải ----------
// dock: khung ghim cố định (khi đủ chỗ); mini: cột vạch nhỏ ở mép phải, rê chuột vào mới bung ra.
const tocBtn = $('#tocBtn');
const tocDock = () => ls.get('toc', false);   // mặc định chỉ hiện vạch nhỏ như Notion; Ctrl+Shift+L để ghim
function renderToc(p) {
  const { toc } = p;
  p.heads = isText(p) ? [...p.editor.querySelectorAll('h1,h2,h3')].filter(h => h.textContent.trim()) : [];
  const hs = p.heads, show = hs.length >= 2;
  toc.hidden = !show;
  tocBtn.hidden = T.toc.hidden;
  if (!show) { p.scroller.classList.remove('withtoc'); return; }
  const min = Math.min(...hs.map(h => +h.tagName[1]));
  const lv = h => +h.tagName[1] - min + 1;
  toc.innerHTML = `<div class="dashes">${hs.map((h, i) => `<i data-k="${i}" style="width:${[16, 11, 7][lv(h) - 1]}px"></i>`).join('')}</div>` +
    `<div class="panel"><div class="hd"><span>${_t('Mục lục')}</span><button class="pinb"></button></div>` +
    `<div class="items">${hs.map((h, i) => `<a data-k="${i}" class="l${lv(h)}" title="${esc(h.textContent.trim())}">${esc(h.textContent.trim())}</a>`).join('')}</div></div>`;
  p.tocOn = -1;
  layoutToc(p);
  trackToc(p);
}
function layoutToc(p) {
  const { toc, scroller } = p;
  if (toc.hidden) return;
  const want = tocDock(), dock = want && scroller.offsetWidth >= 940;
  toc.className = dock ? 'dock' : 'mini';
  scroller.classList.toggle('withtoc', dock);
  tocBtn.classList.toggle('on', want);
  const b = toc.querySelector('.pinb');
  b.innerHTML = icon(want ? 'chevR' : 'pin');
  b.title = want ? _t('Thu gọn mục lục') : _t('Ghim mục lục bên phải');
  const r = scroller.getBoundingClientRect();
  toc.style.top = r.top + (isSplit() ? 46 : 22) + 'px';
  toc.style.right = innerWidth - r.right + 22 + 'px';
  toc.querySelector('.items').style.maxHeight = Math.max(120, innerHeight - r.top - 90) + 'px';
}
function trackToc(p) {
  const { toc, scroller, heads } = p;
  if (toc.hidden) return;
  const line = scroller.getBoundingClientRect().top + 90;
  let a = -1;
  heads.forEach((h, i) => { if (h.getBoundingClientRect().top <= line) a = i; });
  if (a === -1 && heads.length && scroller.scrollTop < 40) a = 0;
  if (a === p.tocOn) return;
  p.tocOn = a;
  toc.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', +x.dataset.k === a));
  const it = toc.querySelector('.items a.on');
  if (it) { const box = it.parentElement; if (it.offsetTop < box.scrollTop || it.offsetTop + it.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = it.offsetTop - box.clientHeight / 2; }
}
function jumpTo({ scroller }, h) {
  if (!h || !h.isConnected) return;
  scroller.scrollTo({ top: scroller.scrollTop + h.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 28, behavior: Motion.reduced() ? 'auto' : 'smooth' });
}
const toggleToc = () => { ls.set('toc', !tocDock()); P.forEach(layoutToc); };
tocBtn.onclick = toggleToc;
for (const p of P) {
  p.toc.addEventListener('click', e => {
    if (e.target.closest('.pinb')) return toggleToc();
    const k = e.target.closest('[data-k]');
    if (k) jumpTo(p, p.heads[+k.dataset.k]);
  });
  let f = 0;
  p.scroller.addEventListener('scroll', () => { if (!f) f = requestAnimationFrame(() => { f = 0; trackToc(p); }); });
  new ResizeObserver(() => { layoutToc(p); if (p !== T) return; if (barTable) placeBar(tblbar, barTable); refreshImg(); }).observe(p.scroller, { box: 'border-box' });
}

async function newPage(parent = null, { go = true, type = 'text' } = {}) {
  await saveNow();
  const sib = kids(parent);
  const m = { id: uid(), parent, type, title: '', created: Date.now(), updated: Date.now(), order: sib.length ? Math.max(...sib.map(s => s.order ?? 0)) + 1 : 0, pinned: false, text: '' };
  pages[m.id] = m;
  await db.save(m, type === 'board' ? '' : '<p><br></p>');
  if (parent) { expanded.add(parent); saveExp(); }
  if (go) await open(m.id, { focusTitle: true }); else renderNav();
  return m;
}

// ---------- Hai trang cạnh nhau: ghi chú hay bảng vẽ đều được ----------
const panes = $('#panes'), paneBar = $('#paneBar');
const TIGHT = 740;              // hẹp hơn thì chỉ hiện ngăn đang dùng
let left = P[0];                // ngăn nằm bên trái
let back = null;                // cặp trang đang mở trước khi sang Việc cần làm
const other = p => P.find(x => x !== p);
const paneWith = pg => P.find(p => p.page === pg);
const pairIds = () => [left, other(left)].map(p => p.page.id);
// Bảng vẽ nào đang được thu nhỏ cho vừa khung (nhớ lại cho lần mở sau)
const notePeek = () => { if (isSplit()) ls.set('peek', [left, other(left)].map(p => isDraw(p) && p.bd.peeking())); };
const emptyPane = p => { clearTimeout(p.t); p.page = null; p.dirty = false; };
function setCur(p) {
  A = p;
  cur = p.page;
  const t = isText(p) ? p : P.find(isText) || T;
  if (t !== T) { hideBars(); T = t; }
}
function clearSlots() {
  P.forEach(emptyPane);
  cur = null;
  titleIn.hidden = true;
}
function layoutPanes() {
  const two = isSplit(), tight = two && $('#main').clientWidth < TIGHT;
  panes.hidden = !cur;
  for (const p of P) {
    p.el.hidden = !p.page || (tight && p !== A);
    p.scroller.hidden = !isText(p);
    p.boardWrap.hidden = !isDraw(p);
    p.el.classList.toggle('on', p === A);
    p.el.classList.toggle('first', p === left);
  }
  panes.classList.toggle('split', two && !tight);
  panes.classList.toggle('pair', two);
  paneBar.hidden = !two || tight;
  $('#toolbar').hidden = !P.some(p => isText(p) && !p.el.hidden);
  P.forEach(layoutToc);
}
new ResizeObserver(() => { if (isSplit()) layoutPanes(); }).observe($('#main'));
// Vẽ lại những phần phụ thuộc trang đang dùng: đường dẫn, nút ghim, mục lục, dòng sáng ở thanh bên
function paintCur() {
  $('#acts').hidden = !cur;
  $('#copyImg').hidden = !isBoard();
  $('#pin').classList.toggle('on', !!cur?.pinned);
  layoutPanes();
  tocBtn.hidden = !isText(T) || T.toc.hidden;
  updateWords();
  renderCrumbs();
  renderNav();
  if (!cur) return;
  ls.set('last', cur.id);
  ls.set('pair', isSplit() ? pairIds() : null);
}
// Bỏ con trỏ khỏi mọi ghi chú trừ ngăn keep, nếu không phím gõ ở bảng vẽ (Delete, Ctrl+V…) lại sửa vào ghi chú
function leaveText(keep) {
  for (const p of P) {
    if (p === keep) continue;
    if (p.el.contains(document.activeElement)) document.activeElement.blur();
    if (p.editor.contains(getSelection().anchorNode)) getSelection().removeAllRanges();
  }
}
// Bấm vào ngăn nào thì phím tắt, nút trên cùng, thanh công cụ theo ngăn đó
function activate(p) {
  if (!p.page || p.page === cur) return;
  other(p).bd.finishEdit();
  leaveText(isText(p) ? p : null);
  hideBars();
  setCur(p);
  paintCur();
}
for (const p of P) {
  const go = e => { if (!e.target.closest('.pane-x')) activate(p); };
  p.el.addEventListener('pointerdown', go, true);
  p.el.addEventListener('focusin', go);
  p.el.querySelector('.pane-x').onclick = () => closePane(p);
}
async function closePane(p) {
  if (!isSplit()) return;
  finishEdits();
  await saveSlot(p);
  if (!isSplit() || p.dirty) return;   // lưu lỗi thì giữ lại, không đóng mất chữ
  const q = other(p);
  hideBars();
  emptyPane(p);
  setCur(q);
  paintCur();
  if (isDraw(q)) q.bd.unpeek(); else q.ed.focusBack();
}
async function openPair(l, r, act) {
  const peek = ls.get('peek', null) || [];
  await open(l, { noBack: true });
  await open(r, { side: true, noBack: true });
  if (isSplit()) [left, other(left)].forEach((p, i) => { if (isDraw(p) && peek[i]) p.bd.showAll(); });   // lần trước đang để vừa khung
  notePeek();
  const p = paneWith(pages[act]);
  if (p) activate(p);
}
const setPane = v => panes.style.setProperty('--pw', v * 100 + '%');
setPane(ls.get('panew', 0.5));
paneBar.addEventListener('pointerdown', e => {
  e.preventDefault();
  paneBar.setPointerCapture(e.pointerId);
  paneBar.classList.add('on');
  const r = panes.getBoundingClientRect(), min = Math.min(0.5, 340 / r.width);
  let v = null;
  const move = ev => { v = Math.max(min, Math.min(1 - min, (ev.clientX - r.left) / r.width)); setPane(v); };
  paneBar.addEventListener('pointermove', move);
  paneBar.addEventListener('lostpointercapture', () => { paneBar.classList.remove('on'); paneBar.removeEventListener('pointermove', move); if (v) ls.set('panew', v); }, { once: true });
});
paneBar.addEventListener('dblclick', () => { setPane(0.5); ls.set('panew', 0.5); });

// o.side: mở ở bên kia, cạnh trang đang dùng.
// Đang mở hai bên mà bấm một trang: nếu chỉ bên kia cùng loại (ghi chú / bảng vẽ) thì thay vào bên kia, còn lại thay vào bên đang dùng
function targetPane(pg, side) {
  if (!cur) return P[0];
  const b = other(A);
  if (side) return b;
  return isSplit() && kindOf(b.page) === kindOf(pg) && kindOf(A.page) !== kindOf(pg) ? b : A;
}
async function open(id, o = {}) {
  const pg = pages[id];
  if (!pg) return;
  if (!cur && back && !o.noBack) {
    const b = back;
    back = null;
    if (b.includes(id) && b.every(x => pages[x])) return openPair(...b, id);
  }
  const has = paneWith(pg);
  if (has) { activate(has); if (isText(has) && !o.focusTitle) has.ed.focusBack(); return; }
  finishEdits();
  await saveNow();
  let data;
  try { data = await db.load(id); } catch (e) { toast(_t('Không mở được trang')); return; }
  if (pages[id] !== pg || paneWith(pg)) return;   // bị xóa, hoặc bấm đúp nên lần trước đã mở rồi
  saveNow();   // chữ vừa gõ trong lúc chờ đọc file
  const p = targetPane(pg, o.side), join = !!cur && !isSplit() && p !== A, board = kindOf(pg) === 'board';
  if (join) left = A;
  leaveText(null);
  hideBars();
  emptyPane(p);
  p.page = pg;
  setCur(p);
  $('#empty').hidden = true;
  leaveTasks();
  if (board) p.bTitle.value = pg.title || '';
  ancestors(pg).forEach(a => expanded.add(a.id));
  saveExp();
  layoutPanes();   // khung phải hiện trước khi nạp: bảng vẽ cần biết kích thước để canh giữa
  if (board) p.bd.load(data.content); else { p.ed.load(data.content); p.scroller.scrollTop = 0; }
  if (isSplit() && !o.noBack) { P.forEach(x => { if (isDraw(x) && (join || x === p)) x.bd.showAll(); }); notePeek(); }
  showView(board ? p.boardWrap : p.scroller.querySelector('.docwrap'));
  setStatus('');
  renderToc(p);
  paintCur();
  if (!board) p.ed.focusStart();
  else if (o.focusTitle || !pg.title) { p.bTitle.focus(); p.bTitle.select(); }
}
function showEmpty() {
  clearSlots();
  layoutPanes();
  leaveTasks();
  $('#acts').hidden = true;
  if ($('#empty').hidden) { $('#empty').hidden = false; showView($('#empty .hero')); }
  $('#crumbs').innerHTML = '';
  setStatus('');
  hideBars();
  renderNav();
}

// Xóa một hoặc nhiều trang (kèm trang con) vào Thùng rác
async function deletePages(rootIds) {
  const asked = [...new Set(rootIds)].filter(id => pages[id]);
  if (!asked.length) return;
  // Trang đang khóa, hoặc có trang con đang khóa, thì giữ lại cả nhánh
  const lockedIn = id => descendants(id).find(i => pages[i].locked);
  rootIds = asked.filter(id => !lockedIn(id));
  const kept = asked.length - rootIds.length;
  if (!rootIds.length) {
    const t = titleOf(pages[lockedIn(asked[0])]);
    toast(asked.length > 1 ? _t('Các trang đã chọn đang khóa hoặc có trang con đang khóa nên không xóa được')
      : pages[asked[0]].locked ? _t('Trang "{t}" đang khóa, hãy mở khóa trước khi xóa', { t })
      : _t('Không xóa được vì trang con "{t}" đang khóa', { t }));
    return;
  }
  const tops = rootIds.filter(id => !ancestors(pages[id]).some(a => rootIds.includes(a.id)));
  const ids = [...new Set(tops.flatMap(descendants))];
  const sub = ids.length - tops.length;
  const names = tops.slice(0, 8).map(id => `<li>${esc(titleOf(pages[id]))}</li>`).join('') + (tops.length > 8 ? `<li>${_t('… và {n} trang khác', { n: tops.length - 8 })}</li>` : '');
  const r = await ask({
    msg: tops.length === 1 ? _t('Xóa "{t}"?', { t: titleOf(pages[tops[0]]) }) : _t('Xóa {n} trang?', { n: tops.length }),
    html: (tops.length > 1 ? `<ul class="dlist">${names}</ul>` : '') +
      `<p style="margin:0">${sub ? _t('Kèm theo {n} trang con bên trong.', { n: sub }) + ' ' : ''}${_t('Các file sẽ được chuyển vào Thùng rác của Windows nên vẫn khôi phục được.')}</p>` +
      (kept ? `<p style="margin:8px 0 0">${_t('Giữ lại {n} trang đã chọn vì đang khóa hoặc có trang con đang khóa.', { n: kept })}</p>` : ''),
    buttons: [[_t('Hủy'), null], [tops.length > 1 ? _t('Xóa {n} trang', { n: ids.length }) : _t('Xóa'), true, 'danger']]
  });
  if (!r) return;
  const curWas = cur;
  // Trang đang mở mà bị xóa: gỡ khỏi ngăn trước, để hẹn giờ lưu không ghi nó trở lại
  P.forEach(p => { if (p.page && ids.includes(p.page.id)) emptyPane(p); });
  await db.remove(ids);
  const up = curWas && [...ancestors(curWas)].reverse().find(a => !ids.includes(a.id));
  ids.forEach(i => { delete pages[i]; picked.delete(i); });
  updatePick();
  const rest = P.find(p => p.page);
  if (curWas && !rest) {
    cur = null;
    const next = up?.id || kids(null)[0]?.id;
    if (next) open(next, { noBack: true }); else showEmpty();
  } else {
    if (cur) { hideBars(); setCur(pages[curWas.id] ? A : rest); paintCur(); if (!isSplit() && isDraw(rest)) rest.bd.unpeek(); } else renderNav();
    P.forEach(p => { if (isText(p)) p.ed.refreshLinks(); });
  }
  toast(ids.length > 1 ? _t('Đã chuyển {n} trang vào Thùng rác', { n: ids.length }) : _t('Đã chuyển vào Thùng rác'));
}
const deletePage = id => deletePages([id]);

// Chọn nhiều trang ở thanh bên: Ctrl+click từng trang, Shift+click chọn cả dải
const picked = new Set();
let pickAnchor = null;
function updatePick() {
  const n = picked.size;
  $('#pickBar').hidden = !n;
  $('#pickN').textContent = _t('Đã chọn {n} trang', { n });
  nav.querySelectorAll('.row').forEach(r => r.classList.toggle('picked', picked.has(r.dataset.id)));
}
function clearPick() { if (!picked.size) return; picked.clear(); pickAnchor = null; updatePick(); }
function pickClick(id, e) {
  if (e.shiftKey) {
    const order = [...new Set([...nav.querySelectorAll('.row')].map(r => r.dataset.id))];
    const from = order.indexOf(pickAnchor || cur?.id), to = order.indexOf(id);
    if (from < 0) picked.add(id);
    else { if (!e.ctrlKey) picked.clear(); order.slice(Math.min(from, to), Math.max(from, to) + 1).forEach(i => picked.add(i)); }
  } else {
    picked.has(id) ? picked.delete(id) : picked.add(id);
    pickAnchor = id;
  }
  updatePick();
}
$('#pickDel').onclick = () => deletePages([...picked]);
// Chạy trước phím tắt của bảng vẽ / việc cần làm để Delete không xóa nhầm thứ khác
document.addEventListener('keydown', e => {
  if (!picked.size || !modal.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest?.('input,textarea,select,[contenteditable="true"],[contenteditable="plaintext-only"]')) return;
  if (e.key === 'Escape') { e.stopImmediatePropagation(); clearPick(); }
  else if (e.key === 'Delete') { e.preventDefault(); e.stopImmediatePropagation(); deletePages([...picked]); }
}, true);
$('#pickClear').onclick = clearPick;

function togglePin(id) {
  const p = pages[id];
  p.pinned = !p.pinned;
  saveMeta(p);
  if (p === cur) $('#pin').classList.toggle('on', p.pinned);
  renderNav();
}

// Khóa trang: không xóa được (kể cả khi xóa trang cha) cho tới khi mở khóa; vẫn viết và vẽ bình thường
function toggleLock(id) {
  const p = pages[id];
  p.locked = !p.locked;
  saveMeta(p);
  renderNav();
  toast(p.locked ? _t('Đã khóa, trang này không xóa được cho tới khi mở khóa') : _t('Đã mở khóa'));
}
const lockItem = id => ({ t: pages[id].locked ? _t('Mở khóa') : _t('Khóa, không cho xóa'), i: pages[id].locked ? 'unlock' : 'lock', run: () => toggleLock(id) });

// ---------- Thanh bên: cây trang ----------
function row(p, d, flat, withPath) {
  const has = !flat && kids(p.id).length > 0;
  const path = withPath ? ancestors(p).map(titleOf).join(' / ') : '';
  return `<div class="row${p === cur ? ' on' : paneWith(p) ? ' on2' : ''}${picked.has(p.id) ? ' picked' : ''}" data-id="${p.id}" style="--d:${d}"${flat ? '' : ' draggable="true"'}>` +
    (flat ? '<span style="width:4px"></span>' : `<button class="tw${has ? '' : ' leaf'}" data-act="tog" tabindex="-1">${icon(expanded.has(p.id) ? 'chevD' : 'chevR')}</button>`) +
    `<span class="pi">${icon(p.type === 'board' ? 'board' : 'page')}</span>` +
    `<span class="nm">${esc(titleOf(p))}${path ? `<small>${esc(path)}</small>` : ''}</span>` +
    (p.locked ? `<span class="lk" title="${_t('Đang khóa, không xóa được')}">${icon('lock')}</span>` : '') +
    `<button class="ra" data-act="more" title="${_t('Tùy chọn')}" tabindex="-1">${icon('more')}</button>` +
    `<button class="ra" data-act="add" title="${_t('Thêm trang con')}" tabindex="-1">${icon('plus')}</button></div>`;
}
function tree(pid, d) { return kids(pid).map(p => row(p, d) + (expanded.has(p.id) ? tree(p.id, d + 1) : '')).join(''); }
function searchResults() {
  const q = norm($('#q').value.trim());
  if (!q) return null;
  const words = q.split(/\s+/);
  return Object.values(pages)
    .map(p => { const t = norm(p.title), b = norm(p.text); return { p, ok: words.every(w => t.includes(w) || b.includes(w)), score: words.filter(w => t.includes(w)).length }; })
    .filter(x => x.ok).sort((a, b) => b.score - a.score || b.p.updated - a.p.updated).map(x => x.p);
}
function renderNav() {
  const res = searchResults();
  let h = '';
  if (res) {
    h = `<div class="sec">${_t('Kết quả tìm kiếm')}</div>` + (res.map(p => row(p, 0, true, true)).join('') || `<p class="none">${_t('Không có trang nào khớp')}</p>`);
  } else {
    const pins = Object.values(pages).filter(p => p.pinned).sort((a, b) => titleOf(a).localeCompare(titleOf(b), 'vi'));
    if (pins.length) h += `<div class="sec">${_t('Đã ghim')}</div>` + pins.map(p => row(p, 0, true)).join('');
    h += `<div class="sec">${_t('Trang')}</div>` + (tree(null, 0) || emptyNav());
  }
  nav.innerHTML = h;
}
// Chưa có trang nào: hình minh họa nhỏ và nút tạo trang đầu tiên
const emptyNav = () => `<div class="nav-empty">
  <svg class="ne-art" viewBox="0 0 120 92" fill="none" aria-hidden="true">
    <rect x="30" y="14" width="56" height="70" rx="9" transform="rotate(-9 58 49)" fill="var(--accs)" stroke="var(--line)"/>
    <rect x="34" y="8" width="56" height="70" rx="9" fill="var(--page)" stroke="var(--line)"/>
    <path d="M45 26h30M45 37h34M45 48h22" stroke="var(--line)" stroke-width="4" stroke-linecap="round"/>
    <path d="M45 26h14" stroke="var(--acc)" stroke-width="4" stroke-linecap="round"/>
    <circle cx="92" cy="66" r="15" fill="var(--acc)"/><path d="M92 59v14M85 66h14" stroke="var(--acc-ink)" stroke-width="3" stroke-linecap="round"/>
    <path d="M22 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="var(--acc)" opacity=".55"/><circle cx="104" cy="20" r="3" fill="var(--acc)" opacity=".35"/>
  </svg>
  <b>${_t('Bắt đầu ghi chép')}</b>
  <p>${_t('Tạo trang đầu tiên để lưu ý tưởng, ghi chú hay bản vẽ.')}</p>
  <button class="primary" data-new="text">${icon('plus')}${_t('Trang ghi chú')}</button>
  <button class="ne-alt" data-new="board">${icon('board')}${_t('Trang vẽ')}</button>
</div>`;
function renderCrumbs() {
  if (!cur) return;
  // Ghi chú: đường dẫn trang cha, rồi tới ô tên trang (sửa được). Bảng vẽ: tên nằm trên bảng, chỉ trang con mới cần đường dẫn
  const up = ancestors(cur), text = kindOf(cur) === 'text', list = text || !up.length ? up : [...up, cur];
  titleIn.hidden = !text;
  if (text) {
    if (document.activeElement !== titleIn || titleIn.dataset.id !== cur.id) titleIn.value = cur.title || '';
    titleIn.dataset.id = cur.id;
    titleIn.placeholder = titleOf({ ...cur, title: '' });
  }
  $('#crumbs').innerHTML = list.map(p => `<button data-id="${p.id}" title="${esc(titleOf(p))}">${esc(titleOf(p))}</button>`).join('<span class="crumb-sep">/</span>') + (text && up.length ? '<span class="crumb-sep">/</span>' : '');
}
$('#crumbs').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b && b.dataset.id !== cur?.id) open(b.dataset.id); });

function pageMenu(id, anchor) {
  const p = pages[id];
  menu(anchor, [
    { t: _t('Mở'), i: 'open', run: () => open(id) },
    ...(cur && !paneWith(p) ? [{ t: _t('Mở bên cạnh'), i: 'split', run: () => open(id, { side: true }) }] : []),
    { t: _t('Thêm trang con'), i: 'plus', run: () => newPage(id) },
    { t: _t('Thêm trang vẽ con'), i: 'board', run: () => newPage(id, { type: 'board' }) },
    { t: p.pinned ? _t('Bỏ ghim') : _t('Ghim lên đầu'), i: 'pin', run: () => togglePin(id) },
    lockItem(id),
    { t: _t('Xuất file…'), i: 'download', run: async () => { if (cur?.id !== id) await open(id); if (cur?.id === id) exportDialog(); } },
    '-',
    { t: _t('Xóa trang'), i: 'trash', danger: true, run: () => deletePage(id) }
  ]);
}
nav.addEventListener('click', e => {
  const nb = e.target.closest('[data-new]');
  if (nb) return newPage(null, { type: nb.dataset.new });
  const r = e.target.closest('.row');
  if (!r) return;
  const id = r.dataset.id;
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (!act && (e.ctrlKey || e.metaKey || e.shiftKey)) { e.preventDefault(); pickClick(id, e); return; }
  if (!act) clearPick();
  if (act === 'tog') toggleBranch(id);
  else if (act === 'add') newPage(id);
  else if (act === 'more') pageMenu(id, e.target.closest('[data-act]'));
  else if (id !== cur?.id) open(id, { side: e.altKey });
});
nav.addEventListener('contextmenu', e => {
  const r = e.target.closest('.row');
  if (!r) return;
  e.preventDefault();
  const at = { left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY };
  if (picked.size > 1 && picked.has(r.dataset.id)) {
    return menu(at, [
      { t: _t('Xóa {n} trang đã chọn', { n: picked.size }), i: 'trash', danger: true, run: () => deletePages([...picked]) },
      { t: _t('Bỏ chọn'), i: 'x', run: clearPick }
    ]);
  }
  clearPick();
  pageMenu(r.dataset.id, at);
});

// Mở/đóng nhánh: mũi tên xoay theo, các trang con hiện lần lượt
function toggleBranch(id) {
  const open = !expanded.has(id);
  open ? expanded.add(id) : expanded.delete(id);
  saveExp();
  renderNav();
  const r = nav.querySelector(`.row[draggable][data-id="${id}"]`);
  if (!r) return;
  const tw = r.querySelector('.tw svg');
  if (tw && !Motion.reduced()) tw.animate([{ rotate: open ? '-90deg' : '90deg' }, { rotate: '0deg' }], { duration: 220, easing: Motion.EASE });
  if (!open) return;
  const ids = new Set(descendants(id).slice(1)), rows = [];
  for (let n = r.nextElementSibling; n && ids.has(n.dataset.id); n = n.nextElementSibling) rows.push(n);
  Motion.stagger(rows);
}

// Kéo thả để sắp xếp: thả ở mép trên/dưới = đặt trước/sau, thả ở giữa = thành trang con
let dragId = null;
const clearDrop = () => nav.querySelectorAll('.drop-in,.drop-before,.drop-after').forEach(x => x.classList.remove('drop-in', 'drop-before', 'drop-after'));
nav.addEventListener('dragstart', e => { const r = e.target.closest('.row'); if (!r) return; dragId = r.dataset.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', titleOf(pages[dragId])); });
nav.addEventListener('dragend', () => { dragId = null; clearDrop(); });
function dropPos(e, r) { const b = r.getBoundingClientRect(), y = (e.clientY - b.top) / b.height; return y < 0.28 ? 'before' : y > 0.72 ? 'after' : 'in'; }
nav.addEventListener('dragover', e => {
  const r = e.target.closest('.row[draggable]');
  if (!dragId || !r || descendants(dragId).includes(r.dataset.id)) return;
  e.preventDefault();
  clearDrop();
  r.classList.add('drop-' + dropPos(e, r));
});
nav.addEventListener('drop', e => {
  const r = e.target.closest('.row[draggable]');
  if (!dragId || !r) return;
  e.preventDefault();
  movePage(dragId, r.dataset.id, dropPos(e, r));
  clearDrop();
});
function movePage(id, tid, pos) {
  const p = pages[id], t = pages[tid];
  if (!p || !t || descendants(id).includes(tid)) return;
  let parent, idx;
  if (pos === 'in') { parent = tid; idx = kids(tid).filter(x => x !== p).length; expanded.add(tid); saveExp(); }
  else { parent = parentOf(t); const s = kids(parent).filter(x => x !== p); idx = s.indexOf(t) + (pos === 'after' ? 1 : 0); }
  const sib = kids(parent).filter(x => x !== p);
  sib.splice(idx, 0, p);
  p.parent = parent;
  sib.forEach((x, i) => { if (x.order !== i || x === p) { x.order = i; saveMeta(x); } });
  renderNav();
  renderCrumbs();
}

// ---------- Tiêu đề trang ----------
// Ghi chú: một ô ở thanh trên cùng, theo trang đang dùng. Bảng vẽ: ô riêng nằm trên mỗi bảng
let titleT;
function nameChanged() { renderNav(); renderCrumbs(); if (isSplit()) P.forEach(x => { if (isText(x)) x.ed.refreshLinks(); }); }
function setTitle(p, k, v) {
  if (!p.page || kindOf(p.page) !== k) return;
  p.page.title = v;
  changed(p, k);
  clearTimeout(titleT);
  titleT = setTimeout(nameChanged, 150);
}
titleIn.addEventListener('input', () => setTitle(A, 'text', titleIn.value));
titleIn.addEventListener('keydown', e => {
  if (['Enter', 'ArrowDown', 'Escape'].includes(e.key) && !e.isComposing && isText(A)) { e.preventDefault(); A.ed.focusStart(); }
});
for (const p of P) {
  p.bTitle.addEventListener('input', () => setTitle(p, 'board', p.bTitle.value));
  p.bTitle.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); p.bTitle.blur(); } });
}

// ---------- Thanh công cụ ----------
const toolbar = $('#toolbar');
toolbar.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
toolbar.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  activate(T);
  if (b.dataset.cmd) { T.ed.exec(b.dataset.cmd); syncToolbar(); }
  if (b.dataset.pop) colorPop(b, b.dataset.pop);
});
$('#block').addEventListener('change', e => { activate(T); T.ed.setBlock(e.target.value); });
const FG = [[_t('Mặc định'), null], [_t('Xám'), '#8b8d98'], [_t('Đỏ'), '#e5484d'], [_t('Cam'), '#f76b15'], [_t('Vàng'), '#c98a00'], [_t('Xanh lá'), '#2f9e5b'], [_t('Xanh dương'), '#0b84e0'], [_t('Tím'), '#8e4ec6'], [_t('Hồng'), '#d6409f']];
const HL = [[_t('Không tô'), null], [_t('Xám'), 'rgba(139,141,152,.28)'], [_t('Đỏ'), 'rgba(229,72,77,.25)'], [_t('Cam'), 'rgba(247,107,21,.25)'], [_t('Vàng'), 'rgba(255,214,10,.4)'], [_t('Xanh lá'), 'rgba(48,164,108,.26)'], [_t('Xanh dương'), 'rgba(11,132,224,.24)'], [_t('Tím'), 'rgba(142,78,198,.26)'], [_t('Hồng'), 'rgba(214,64,159,.25)']];
function colorPop(btn, kind) {
  const list = kind === 'fg' ? FG : HL;
  showPop(btn, `<div class="colors">${list.map(([t, c], i) => `<button data-k="${i}"><span class="chip" style="${kind === 'fg' ? `color:${c || 'var(--ink)'}` : `background:${c || 'transparent'}`}">${kind === 'fg' ? 'A' : ''}</span>${t}</button>`).join('')}</div>`);
  pop.onmousedown = e => e.preventDefault();
  pop.onclick = e => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    const c = list[b.dataset.k][1];
    hidePop();
    T.ed.color(kind, c);
    if (c) $(kind === 'fg' ? '#fgBar' : '#hlBar').style.background = c;
  };
}
function syncToolbar() {
  const s = T.ed.state();
  if (!s.ok) { hideTblBar(); return; }
  $('#block').value = s.block;
  toolbar.querySelectorAll('[data-cmd]').forEach(b => {
    const c = b.dataset.cmd;
    b.classList.toggle('on', !!(s[c] === true || (['ul', 'ol', 'todo'].includes(c) && s.list === c)));
  });
  if (s.cell) showTblBar(s.cell.closest('table')); else hideTblBar();
}

// Thanh nổi cho bảng và ảnh
const tblbar = $('#tblbar'), imgbar = $('#imgbar');
let barTable = null, barImg = null;
function placeBar(bar, target) {
  const r = target.getBoundingClientRect(), sr = T.scroller.getBoundingClientRect();
  bar.hidden = false;
  let top = r.top - bar.offsetHeight - 6;
  if (top < sr.top + 4) top = Math.min(r.bottom + 6, sr.bottom - bar.offsetHeight - 4);
  bar.style.top = top + 'px';
  // Canh phải theo đối tượng để không che chữ ở đầu dòng
  bar.style.left = Math.max(sr.left + 4, Math.min(r.right - bar.offsetWidth, sr.right - bar.offsetWidth - 8)) + 'px';
  if (r.bottom < sr.top || r.top > sr.bottom) bar.hidden = true;
}
function showTblBar(t) { barTable = t; placeBar(tblbar, t); }
function hideTblBar() { barTable = null; tblbar.hidden = true; }
function showImgBar(img) {
  barImg = img;
  if (img) placeBar(imgbar, img); else imgbar.hidden = true;
  placeBox();
}
function hideBars() { hideTblBar(); showImgBar(null); }
function refreshImg() {
  if (!barImg) return;
  if (!barImg.isConnected) { showImgBar(null); return; }
  placeBar(imgbar, barImg);
  placeBox();
}
for (const p of P) p.scroller.addEventListener('scroll', () => { p.ed.closeSlash(); if (p !== T) return; if (barTable) placeBar(tblbar, barTable); refreshImg(); });
addEventListener('resize', () => { if (barTable) placeBar(tblbar, barTable); refreshImg(); });

// Khung chọn ảnh với 4 tay kéo ở góc: kéo để đổi kích thước tự do, luôn giữ tỉ lệ
const imgbox = document.createElement('div');
imgbox.id = 'imgbox';
imgbox.hidden = true;
imgbox.innerHTML = ['nw', 'ne', 'sw', 'se'].map(c => `<i data-c="${c}"></i>`).join('') + '<span id="imgsize"></span>';
document.body.append(imgbox);
function placeBox() {
  if (!barImg || !barImg.isConnected) { imgbox.hidden = true; return; }
  const r = barImg.getBoundingClientRect(), sr = T.scroller.getBoundingClientRect();
  if (r.bottom < sr.top || r.top > sr.bottom) { imgbox.hidden = true; return; }
  imgbox.hidden = false;
  Object.assign(imgbox.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  // Không cho khung tràn lên thanh công cụ khi ảnh bị cuộn khuất một phần
  const cutTop = Math.max(0, sr.top - r.top), cutBot = Math.max(0, r.bottom - sr.bottom);
  imgbox.style.clipPath = cutTop || cutBot ? `inset(${cutTop}px -10px ${cutBot}px -10px)` : '';
}
imgbox.addEventListener('pointerdown', e => {
  const h = e.target.closest('[data-c]');
  if (!h || !barImg) return;
  e.preventDefault();
  h.setPointerCapture(e.pointerId);
  const img = barImg;
  const orig = img.getAttribute('style');
  const startW = img.getBoundingClientRect().width;
  const x0 = e.clientX;
  const fromLeft = h.dataset.c.includes('w');
  const maxW = T.editor.clientWidth;
  const size = $('#imgsize');
  imgbox.classList.add('drag');
  const move = ev => {
    let w = startW + (fromLeft ? x0 - ev.clientX : ev.clientX - x0);
    w = Math.round(Math.max(40, Math.min(maxW, w)));
    img.style.width = w + 'px';
    size.textContent = `${w} × ${Math.round(img.getBoundingClientRect().height)}`;
    placeBox();
    placeBar(imgbar, img);
  };
  let ended = false;
  const up = () => {
    if (ended) return;
    ended = true;
    h.removeEventListener('pointermove', move);
    imgbox.classList.remove('drag');
    const w = img.style.width;
    // Trả về kiểu cũ rồi ghi kích thước mới qua editor để Ctrl+Z hoàn tác được
    if (orig === null) img.removeAttribute('style'); else img.setAttribute('style', orig);
    T.ed.imageWidth(img, w);
    refreshImg();
  };
  h.addEventListener('pointermove', move);
  h.addEventListener('pointerup', up, { once: true });
  h.addEventListener('lostpointercapture', up, { once: true });
});
tblbar.addEventListener('mousedown', e => e.preventDefault());
tblbar.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { T.ed.tableAct(b.dataset.t); syncToolbar(); } });
imgbar.addEventListener('mousedown', e => e.preventDefault());
imgbar.addEventListener('click', e => {
  const b = e.target.closest('[data-w]');
  if (!b || !barImg) return;
  if (b.dataset.w === 'del') { T.ed.removeNode(barImg); showImgBar(null); return; }
  T.ed.imageWidth(barImg, b.dataset.w);
  refreshImg();
});

function pickImage() {
  return new Promise(res => {
    const f = $('#file');
    f.value = '';
    f.onchange = () => res(f.files[0] || null);
    f.click();
  });
}

// ---------- Xuất file ----------
const EXPORT_CSS = `body{font:16px/1.7 "Segoe UI",system-ui,sans-serif;color:#2b2236;max-width:780px;margin:40px auto;padding:0 32px;white-space:pre-wrap;tab-size:4}
.tocblk{white-space:normal;margin:10px 0;padding:8px 12px;background:#f6f3fa;border-radius:8px}.tocblk a{display:block;color:#5b5368;padding:2px 0;text-decoration:none}.tocblk .l2{padding-left:18px}.tocblk .l3{padding-left:36px}
h1,h2,h3{color:#1c1427;line-height:1.25}h1.title{font-size:34px;margin:0 0 18px}p{margin:2px 0}
ul,ol{margin:2px 0;padding-left:26px;text-align:left}li{margin:1px 0}ul:not(.todo){list-style:none}ul:not(.todo)>li{position:relative}ul:not(.todo)>li::before{content:"–";position:absolute;left:-20px;width:16px;text-align:center}ul:not(.todo)>li:is([style*="center"],[style*="right"])::before{position:static;display:inline-block;width:auto;margin-right:.45em}ol>li:is([style*="center"],[style*="right"]){list-style-position:inside}
ol ol{list-style:lower-alpha}ol ol ol{list-style:lower-roman}ul.todo{list-style:none;padding-left:4px}ul.todo>li{position:relative;padding-left:28px}
ul.todo>li::before{content:"";position:absolute;left:1px;top:5px;width:15px;height:15px;border:1.5px solid #888;border-radius:4px}ul.todo>li.done{color:#888;text-decoration:line-through}ul.todo>li.done::before{content:"✓";color:#fff;background:#7b2cbf;border-color:#7b2cbf;font-size:12px;line-height:15px;text-align:center}
table{border-collapse:collapse;width:100%;margin:10px 0;white-space:normal}td,th{border:1px solid #ddd;padding:6px 10px;text-align:left;vertical-align:top}th{background:#f5f2f8}
pre{background:#f6f4f8;border:1px solid #e5e0ea;border-radius:8px;padding:12px 16px;font:14px/1.6 Consolas,monospace}code{font-family:Consolas,monospace;background:#f1edf5;padding:1px 4px;border-radius:4px}
blockquote{border-left:3px solid #7b2cbf;margin:8px 0;padding:2px 0 2px 16px;color:#6b6075}img{max-width:100%}hr{border:0;border-top:1px solid #ddd;margin:18px 0}a{color:#7b2cbf}a.pagelink{font-weight:600;text-decoration:none}`;
// Ảnh lưu ở file riêng (agnote://asset/...) → khi xuất thì nhúng lại vào để file mang đi đâu cũng xem được
async function saveAsset(dataUrl) { try { return db.saveAsset ? await db.saveAsset(dataUrl) : dataUrl; } catch { return dataUrl; } }
async function assetToData(src) {
  try { const b = await (await fetch(src)).blob(); return await new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); }); } catch { return src; }
}
async function inlineAssets(html) {
  for (const u of new Set(html.match(/agnote:\/\/asset\/[a-z0-9.]+/g) || [])) html = html.split(u).join(await assetToData(u));
  return html;
}
async function exportHtml() {
  return inlineAssets(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${esc(titleOf(cur))}</title><style>${EXPORT_CSS}</style></head><body>${cur.title ? `<h1 class="title">${esc(cur.title)}</h1>` : ''}${A.ed.html()}</body></html>`);
}
function toMarkdown(root) {
  const inl = n => [...n.childNodes].map(c => {
    if (c.nodeType === 3) return c.data;
    if (c.nodeType !== 1) return '';
    const t = c.tagName, s = inl(c);
    if (t === 'UL' || t === 'OL') return '';
    if ((t === 'B' || t === 'STRONG') && s.trim()) return `**${s}**`;
    if ((t === 'I' || t === 'EM') && s.trim()) return `*${s}*`;
    if (t === 'S' || t === 'STRIKE') return `~~${s}~~`;
    if (t === 'CODE') return '`' + s + '`';
    if (t === 'A') return c.classList.contains('pagelink') ? `[[${s}]]` : `[${s}](${c.getAttribute('href')})`;
    if (t === 'BR') return '\n';
    if (t === 'IMG') return `![${_t('ảnh')}]()`;
    return s;
  }).join('');
  const out = [];
  const list = (L, depth) => {
    let i = 1;
    for (const li of L.children) {
      const mark = L.tagName === 'OL' ? `${i++}.` : L.classList.contains('todo') ? (li.classList.contains('done') ? '- [x]' : '- [ ]') : '-';
      out.push('    '.repeat(depth) + mark + ' ' + inl(li).trim());
      for (const sub of li.children) if (sub.tagName === 'UL' || sub.tagName === 'OL') list(sub, depth + 1);
    }
  };
  for (const b of root.children) {
    const t = b.tagName;
    if (/^H[1-3]$/.test(t)) out.push('#'.repeat(+t[1]) + ' ' + inl(b).trim(), '');
    else if (t === 'UL' || t === 'OL') { list(b, 0); out.push(''); }
    else if (t === 'PRE') out.push('```', b.innerText.replace(/\n$/, ''), '```', '');
    else if (t === 'BLOCKQUOTE') out.push(inl(b).trim().split('\n').map(l => '> ' + l).join('\n'), '');
    else if (t === 'HR') out.push('---', '');
    else if (b.classList.contains('tocblk')) { const a = [...b.querySelectorAll('a')]; if (a.length) out.push(...a.map(x => '  '.repeat(+x.className.slice(1) - 1) + '- ' + x.textContent), ''); }
    else if (t === 'TABLE') {
      const rows = [...b.querySelectorAll('tr')].map(r => [...r.children].map(c => inl(c).replace(/\|/g, '\\|').replace(/\n/g, ' ').trim()));
      if (rows.length) out.push('| ' + rows[0].join(' | ') + ' |', '|' + rows[0].map(() => ' --- ').join('|') + '|', ...rows.slice(1).map(r => '| ' + r.join(' | ') + ' |'), '');
    } else { const s = inl(b).trim(); if (s) out.push(s, ''); }
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
// Icon từng loại file: tờ giấy gập góc, mỗi loại một màu và một hình (tự vẽ, không dùng logo của hãng nào)
const FILE_ICONS = {
  pdf: ['#ff6b5e', '#d92d20', '<path d="M12.2 30v-8h2.6a2.4 2.4 0 0 1 0 4.8h-2.6M19 22v8h1.6a4 4 0 0 0 0-8zM27 30v-8h4.4M27 26.2h3.6" stroke-width="1.9"/>'],
  docx: ['#4c9bff', '#1d5fd1', '<path d="M12.6 19.5l3 10.5 4.4-9.4 4.4 9.4 3-10.5" stroke-width="2.6"/>'],
  html: ['#ffa24d', '#e8590c', '<path d="M15.6 20.5L11 25l4.6 4.5M24.4 20.5L29 25l-4.6 4.5M21.6 19l-3.2 12" stroke-width="2.4"/>'],
  md: ['#8b93a7', '#4a5168', '<path d="M11.4 29.6v-8.4l3.8 4.6 3.8-4.6v8.4M26.4 21v8M23 26l3.4 3.6 3.4-3.6" stroke-width="2.3"/>'],
  txt: ['#43c6b5', '#0f8f80', '<path d="M13 19.5h14M13 24.5h14M13 29.5h8.5" stroke-width="2.4"/>'],
  png: ['#b07bff', '#7b2fe0', '<circle cx="15.4" cy="19.6" r="2" fill="#fff" stroke="none"/><path d="M10.8 31l6-6.6 3.8 3.9 3.2-3.4 5.4 6.1" stroke-width="2.3"/>'],
  svg: ['#ffc53d', '#e08700', '<path d="M12.6 28.6c1-7.2 5-9.4 7.4-9.4s6.4 2.2 7.4 9.4M13.6 19.2h12.8" stroke-width="2"/><g fill="#fff" stroke="none"><rect x="10.2" y="27.2" width="4.6" height="4.6" rx="1"/><rect x="25.2" y="27.2" width="4.6" height="4.6" rx="1"/><rect x="17.7" y="16.9" width="4.6" height="4.6" rx="1"/><circle cx="12.6" cy="19.2" r="1.7"/><circle cx="27.4" cy="19.2" r="1.7"/></g>']
};
const fileIcon = k => {
  const [a, b, art] = FILE_ICONS[k];
  return `<svg class="fmt-ic" viewBox="0 0 40 40" fill="none" aria-hidden="true"><defs><linearGradient id="fi-${k}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <path d="M10 2h14l10 10v22a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" fill="url(#fi-${k})"/><path d="M24 2l10 10h-7a3 3 0 0 1-3-3z" fill="#fff" fill-opacity=".42"/>
    <g stroke="#fff" stroke-linecap="round" stroke-linejoin="round">${art}</g></svg>`;
};
// Các ô chọn định dạng (bấm vào là xuất luôn), nút Hủy để riêng ở dưới. Hai loại hay dùng nằm hàng trên, còn lại là ô nhỏ
const fmtCards = (intro, list) => `<p class="fmt-intro">${intro}</p><div class="fmts">${list.map(([v, name, desc]) =>
  `<button class="fmt" data-pick="${v}">${fileIcon(v)}<span class="fmt-t"><b>${name}</b><small>${desc}</small></span></button>`).join('')}</div>`;
async function exportDialog() {
  if (!cur) return;
  await saveNow();
  if (isBoard()) {
    const r = await ask({
      msg: _t('Xuất bảng vẽ ra file'),
      html: fmtCards(_t('Chọn định dạng. File được lưu vào nơi bạn chọn, mặc định là thư mục Documents.'), [
        ['png', 'PNG', _t('Ảnh thường, mở được ở mọi nơi')],
        ['svg', 'SVG', _t('Ảnh vector, phóng to không bị vỡ')]
      ]),
      buttons: [[_t('Hủy'), null]]
    });
    if (!r) return;
    try {
      const data = r.v === 'png' ? await A.bd.exportPNG() : await A.bd.exportSVG();
      const path = await db.exportFile({ name: titleOf(cur), ext: r.v, data, label: r.v === 'png' ? _t('Ảnh PNG') : _t('Ảnh vector SVG') });
      if (path) toast(_t('Đã xuất: {p}', { p: typeof path === 'string' ? path : r.v.toUpperCase() }));
    } catch (e) { toast(_t('Xuất file lỗi: {e}', { e: e.message })); }
    return;
  }
  const r = await ask({
    msg: _t('Xuất trang ra file'),
    html: fmtCards(_t('Chọn định dạng. File được lưu vào nơi bạn chọn, mặc định là thư mục Documents.'), [
      ['pdf', 'PDF', _t('Để in hoặc gửi đi, giữ nguyên định dạng')],
      ['docx', 'Word', _t('Mở ra sửa tiếp bằng Word')],
      ['html', 'HTML', _t('Mở bằng trình duyệt web')],
      ['md', 'Markdown', _t('Dùng cho Notion, Obsidian, GitHub')],
      ['txt', 'TXT', _t('Chỉ có chữ, không định dạng')]
    ]),
    buttons: [[_t('Hủy'), null]]
  });
  if (!r) return;
  const ext = r.v;
  const lang = { vi: 'vi-VN', en: 'en-US', es: 'es-ES' }[I18N.lang] || 'en-US';
  try {
    const data = ext === 'docx' ? await Docx.toDataUrl(A.editor, { title: cur.title, lang, load: assetToData }) : ext === 'txt' ? (cur.title ? cur.title + '\n\n' : '') + A.ed.text() : ext === 'md' ? (cur.title ? `# ${cur.title}\n\n` : '') + toMarkdown(A.editor) : await exportHtml();
    const path = await db.exportFile({ name: titleOf(cur), ext, data, label: { pdf: 'PDF', docx: 'Word', html: _t('Trang web'), txt: _t('Văn bản'), md: 'Markdown' }[ext] });
    if (path) toast(_t('Đã xuất: {p}', { p: typeof path === 'string' ? path : ext.toUpperCase() }));
  } catch (e) { toast(_t('Xuất file lỗi: {e}', { e: e.message })); }
}

// ---------- Giao diện (bảng màu Devopags) ----------
// Bảng chỉnh giao diện + ngôn ngữ: nằm trong hộp Cài đặt
function themePanelHtml() {
  const c = Theme.cfg;
  return `<h4>${_t('Chế độ')}</h4>
    <div class="seg">${[['system', _t('Theo Windows')], ['light', _t('Sáng')], ['dark', _t('Tối')]].map(([v, t]) => `<button data-mode="${v}" class="${c.mode === v ? 'on' : ''}">${t}</button>`).join('')}</div>
    <label class="tog"><input type="checkbox" class="softChk" ${c.soft ? 'checked' : ''}><span>${_t('Dịu mắt')}<small>${_t('Nền bớt chói, chữ bớt gắt')}</small></span></label>
    <h4>${_t('Màu nhấn')}</h4>
    <div class="accents">${Theme.PRESETS.map(p => `<button data-hex="${p.hex}" title="${esc(p.label)} ${p.hex}" style="background:${p.hex}" class="${c.accent.toLowerCase() === p.hex ? 'on' : ''}"></button>`).join('')}</div>
    <div class="hexrow"><input type="text" class="hexIn" value="${esc(c.accent)}" maxlength="7" spellcheck="false" placeholder="${Theme.DEFAULT}"><input type="color" class="hexPick" value="${esc(c.accent)}" title="${_t('Chọn màu bất kỳ')}"></div>
    <h4>${_t('Nền gradient')}</h4>
    <div class="grads"><button data-grad="" class="${c.grad ? '' : 'on'}">${_t('Tắt')}</button>${Theme.GRADS.map(g => `<button data-grad="${g.id}" title="${esc(g.label)}" aria-label="${esc(g.label)}" style="background:${Theme.dark ? g.dark : g.light}" class="${c.grad === g.id ? 'on' : ''}"></button>`).join('')}</div>
    <h4>${_t('Ngôn ngữ')}</h4>
    <div class="langs">${I18N.LANGS.map(([v, n]) => `<button data-lang="${v}" class="${I18N.lang === v ? 'on' : ''}">${n}</button>`).join('')}</div>`;
}
// Gắn thao tác cho bảng trong `box`; rerender() vẽ lại khi đổi chế độ / màu có sẵn
function bindThemePanel(box, rerender) {
  box.onclick = e => {
    const m = e.target.closest('button[data-mode]'), h = e.target.closest('button[data-hex]'), l = e.target.closest('button[data-lang]'), g = e.target.closest('button[data-grad]');
    if (l) return setLang(l.dataset.lang);
    if (m) Theme.set({ mode: m.dataset.mode });
    else if (h) Theme.set({ accent: h.dataset.hex });
    else if (g) Theme.set(g.dataset.grad ? { grad: g.dataset.grad, accent: Theme.GRADS.find(x => x.id === g.dataset.grad).accent } : { grad: '' });
    else return;
    rerender();
  };
  box.querySelector('.softChk').onchange = e => Theme.set({ soft: e.target.checked });
  const hexIn = box.querySelector('.hexIn'), hexPick = box.querySelector('.hexPick');
  const setHex = v => { v = v.trim().toLowerCase(); if (!v.startsWith('#')) v = '#' + v; if (Theme.isHex(v)) { Theme.set({ accent: v }); box.querySelectorAll('[data-hex]').forEach(b => b.classList.toggle('on', b.dataset.hex === v)); hexPick.value = v; Profile.paint(); } };
  hexIn.oninput = e => setHex(e.target.value);
  hexPick.oninput = e => { hexIn.value = e.target.value; setHex(e.target.value); };
}
async function setLang(l) {
  if (l === I18N.lang) return;
  hidePop();
  await saveNow();
  await tk.flush();
  I18N.set(l);
  db.reload();
}
$('#meBtn').onclick = () => Profile.openSettings();

// ---------- Hướng dẫn sử dụng ----------
let helpTab = 'start';
function openHelp(tab) {
  if (!modal.hidden) return;
  hidePop();
  if (tab) helpTab = tab;
  const box = modal.querySelector('.box');
  const render = () => {
    mBody.querySelector('.hnav').innerHTML = (I18N_HELP[I18N.lang] || I18N_HELP.vi).map(s => `<button data-h="${s.id}" class="${s.id === helpTab ? 'on' : ''}">${esc(s.t)}</button>`).join('');
    const c = mBody.querySelector('.hbody');
    c.innerHTML = (I18N_HELP[I18N.lang] || I18N_HELP.vi).find(s => s.id === helpTab).html;
    c.scrollTop = 0;
  };
  box.classList.add('wide');
  ask({ msg: _t('Hướng dẫn sử dụng agnote'), html: '<div class="help"><nav class="hnav"></nav><div class="hbody"></div></div>', buttons: [[_t('Đóng'), null, 'primary']] })
    .then(() => { box.classList.remove('wide'); mBody.onclick = null; });
  render();
  mBody.onclick = e => { const b = e.target.closest('[data-h]'); if (b && b.dataset.h !== helpTab) { helpTab = b.dataset.h; render(); Motion.enter(mBody.querySelector('.hbody'), { y: 6, scale: 1, duration: 200 }); } };
}
$('#helpBtn').onclick = () => openHelp();

// ---------- Có gì mới (nội dung ở changelog.js) ----------
async function openNews() {
  if (!modal.hidden) return;
  hidePop();
  const ver = (await db.appVersion?.())?.version;
  seenNews();
  const box = modal.querySelector('.box'), day = d => I18N.lang === 'vi' ? d.split('-').reverse().join('/') : new Intl.DateTimeFormat(I18N.lang, { dateStyle: 'medium' }).format(new Date(d + 'T00:00'));
  box.classList.add('wide', 'set');
  ask({
    msg: _t('Có gì mới'),
    html: `<div class="news">${CHANGELOG.map(c => `<section${c.v === ver ? ' class="now"' : ''}><h4>${c.v}<small>${day(c.date)}</small>${c.v === ver ? `<em>${_t('Bản đang dùng')}</em>` : ''}</h4><ul>${(c[I18N.lang] || c.vi).map(t => `<li>${t}</li>`).join('')}</ul></section>`).join('')}</div>`,
    buttons: [[_t('Đóng'), null, 'primary']]
  }).then(() => box.classList.remove('wide', 'set'));
}
// Lên bản mới thì báo một lần; người mới cài thì không báo
async function checkNews(isNew) {
  const v = (await db.appVersion?.())?.version;
  if (!v || ls.get('seenVer', '') === v) return;
  if (isNew || !CHANGELOG.some(c => c.v === v)) return ls.set('seenVer', v);
  newsVer = v;
  renderUpdate();
}
async function seenNews() {
  const v = (await db.appVersion?.())?.version;
  if (v) ls.set('seenVer', v);
  if (newsVer) { newsVer = ''; renderUpdate(); }
}

// ---------- Thanh bên: thu gọn, đổi độ rộng ----------
function setCollapsed(v, anim = true) {
  $('#app').classList.toggle('anim', anim && !Motion.reduced());
  $('#app').classList.toggle('collapsed', v);
  $('#expand').hidden = !v;
  ls.set('collapsed', v);
}
$('#collapse').onclick = () => setCollapsed(true);
$('#expand').onclick = () => setCollapsed(false);
const resizer = $('#resizer');
resizer.addEventListener('pointerdown', e => {
  resizer.setPointerCapture(e.pointerId);
  resizer.classList.add('on');
  $('#app').classList.remove('anim');
  const move = ev => { const w = Math.max(200, Math.min(440, ev.clientX)); document.documentElement.style.setProperty('--sw', w + 'px'); };
  const up = () => { resizer.classList.remove('on'); resizer.removeEventListener('pointermove', move); ls.set('sw', getComputedStyle(document.documentElement).getPropertyValue('--sw').trim()); };
  resizer.addEventListener('pointermove', move);
  resizer.addEventListener('pointerup', up, { once: true });
});

// ---------- Nút & phím tắt chung ----------
$('#newPage').onclick = () => newPage(null);
$('#newBoard').onclick = () => newPage(null, { type: 'board' });
$('#copyImg').onclick = async () => { if (!isBoard()) return; try { await db.copyImage(await A.bd.exportPNG()); toast(_t('Đã sao chép ảnh bảng vẽ, dán vào đâu cũng được')); } catch (e) { toast(_t('Không sao chép được: {e}', { e: e.message })); } };
$('#emptyNew').onclick = () => newPage(null);
$('#pin').onclick = () => cur && togglePin(cur.id);
$('#export').onclick = exportDialog;
$('#more').onclick = e => cur && menu(e.currentTarget, [
  { t: _t('Thêm trang con'), i: 'plus', run: () => newPage(cur.id) },
  { t: _t('Thêm trang vẽ con'), i: 'board', run: () => newPage(cur.id, { type: 'board' }) },
  lockItem(cur.id),
  { t: _t('Mở thư mục các trang'), i: 'folder', run: () => db.openDir() },
  '-',
  { t: _t('Xóa trang'), i: 'trash', danger: true, run: () => deletePage(cur.id) }
], { align: 'right' });
$('#q').addEventListener('input', renderNav);
$('#q').addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.target.value = ''; renderNav(); e.target.blur(); }
  if (e.key === 'Enter') { const first = searchResults()?.[0]; if (first) { open(first.id); e.target.value = ''; renderNav(); } }
});
document.addEventListener('keydown', e => {
  if (!modal.hidden) return;
  if (e.key === 'F1') { e.preventDefault(); openHelp(); return; }
  const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (e.key === 'Escape' && !pop.hidden) { hidePop(); return; }
  if (!c) return;
  if (k === 'n') { e.preventDefault(); newPage(e.shiftKey && cur ? cur.id : null); }
  else if (k === 'd' && e.shiftKey) { e.preventDefault(); newPage(null, { type: 'board' }); }
  else if (k === 't' && !e.shiftKey) { e.preventDefault(); openTasks(); }
  else if (k === 'p' || (k === 'f' && !P.some(p => p.editor === document.activeElement))) { e.preventDefault(); setCollapsed(false); $('#q').focus(); $('#q').select(); }
  else if (k === 's') { e.preventDefault(); if (cur) { P.forEach(p => { p.dirty = !!p.page; }); saveNow().then(() => { if (!P.some(p => p.dirty)) toast(_t('Đã lưu')); }); } }
  else if (k === 'e' && e.shiftKey) { e.preventDefault(); exportDialog(); }
  else if (k === 'l' && e.shiftKey) { e.preventDefault(); if (!tocBtn.hidden) toggleToc(); }
  else if (k === ',') { e.preventDefault(); Profile.openSettings(); }
  else if (k === '\\') { e.preventDefault(); setCollapsed(!$('#app').classList.contains('collapsed')); }
});
db.onFlush(async () => { await saveNow(); await tk.flush(); });

// ---------- Bản mới (kiểu Notion): thẻ nhỏ ở chân thanh bên ----------
// Có bản mới → "Cập nhật ngay" → tải (có tiến độ) → "Khởi động lại để cập nhật". Không tự tải, không tự cài.
const updCard = $('#updCard');
const updHidden = new Set();   // bấm "Để sau": ẩn thẻ của phiên bản đó tới lần mở app sau
let upd = { state: 'idle' };
let newsVer = '';   // vừa lên bản này mà chưa xem "Có gì mới" → hiện thẻ khi không có thông báo cập nhật nào khác
function renderUpdate(s = upd) {
  upd = s || { state: 'idle' };
  const v = upd.version || '', p = upd.percent || 0;
  if (upd.state === 'downloading' && updCard.querySelector('.up-bar')) {   // chỉ nhích thanh tiến độ, không vẽ lại cả thẻ
    updCard.querySelector('.up-bar i').style.width = p + '%';
    updCard.querySelector('.up-hd b').textContent = _t('Đang tải bản cập nhật… {p}%', { p });
    return;
  }
  const head = (ic, t, x) => `<div class="up-hd">${icon(ic)}<b>${t}</b>${x ? `<button class="up-x" title="${esc(_t('Để sau'))}">${icon('x')}</button>` : ''}</div>`;
  let h = '';
  if (upd.state === 'available' && !updHidden.has(v)) h = head('update', esc(_t('Có bản mới {v}', { v })), true) + `<button class="primary up-go">${_t('Cập nhật ngay')}</button>`;
  else if (upd.state === 'downloading') h = head('download', esc(_t('Đang tải bản cập nhật… {p}%', { p }))) + `<div class="up-bar"><i style="width:${p}%"></i></div>`;
  else if (upd.state === 'ready') h = head('tick', esc(_t('Đã sẵn sàng bản {v}', { v }))) + `<button class="primary up-restart">${_t('Khởi động lại để cập nhật')}</button>`;
  else if (upd.state === 'error') h = head('update', esc(_t('Không tải được bản cập nhật')), true) + `<button class="up-go">${_t('Thử lại')}</button>`;
  else if (newsVer) h = head('tick', esc(_t('Đã cập nhật lên {v}', { v: newsVer })), true) + `<button class="up-news">${_t('Xem có gì mới')}</button>`;
  const was = updCard.hidden;
  updCard.innerHTML = h;
  updCard.hidden = !h;
  if (h && was) Motion.enter(updCard, { y: 10, scale: 0.97, origin: 'bottom', duration: 260 });
}
updCard.onclick = async e => {
  if (e.target.closest('.up-news')) openNews();
  else if (e.target.closest('.up-x') && updCard.querySelector('.up-news')) seenNews();
  else if (e.target.closest('.up-x')) { updHidden.add(upd.version); renderUpdate(upd.state === 'error' ? { state: 'available', version: upd.version } : upd); }
  else if (e.target.closest('.up-go')) { renderUpdate({ state: 'downloading', version: upd.version, percent: 0 }); db.updateDownload?.(); }
  else if (e.target.closest('.up-restart')) {
    e.target.closest('.up-restart').disabled = true;
    await saveNow(); await tk.flush();
    toast(_t('Đang cài bản mới…'));
    db.updateInstall?.();
  }
};
db.onUpdate?.(renderUpdate);
db.updateState?.().then(s => s && renderUpdate(s));
addEventListener('beforeunload', () => { saveNow(); tk.flush(); });

// ---------- Trang chào mừng cho lần mở đầu tiên ----------
I18N_WELCOME.vi = { title: 'Chào mừng đến agnote', html: `<p>Đây là nơi ghi chép của riêng bạn. Mọi thứ tự động lưu ngay trên máy bạn.</p>
<h2>Danh sách kiểu Word</h2>
<ul><li>Gõ <code>-</code> rồi dấu cách để bắt đầu danh sách<ul><li>Nhấn <b>Tab</b> để thụt vào một cấp<ul><li>Cấp nào cũng là một dấu gạch ngang</li></ul></li><li>Nhấn <b>Shift+Tab</b> để lùi ra</li></ul></li><li>Nhấn <b>Enter</b> hai lần để thoát khỏi danh sách</li><li>Bôi đen nhiều dòng rồi nhấn Tab để thụt cả nhóm</li></ul>
<ol><li>Gõ <code>1.</code> rồi dấu cách để đánh số</li><li>Cấp con tự chuyển sang a, b, c<ol><li>như thế này</li></ol></li></ol>
<h2>Gõ / để chèn</h2>
<p>Gõ <code>/</code> ở đầu dòng hoặc sau dấu cách để chèn tiêu đề, bảng, checklist, ảnh, khối code hoặc <b>trang con</b>.</p>
<ul class="todo"><li class="done">Mở agnote lần đầu</li><li>Tạo trang đầu tiên của bạn</li><li>Kéo thả trang ở thanh bên để sắp xếp hoặc lồng vào nhau</li></ul>
<h2>Phím tắt</h2>
<table><tbody><tr><th>Phím</th><th>Tác dụng</th></tr><tr><td>Ctrl+N</td><td>Trang mới (Ctrl+Shift+N: trang con)</td></tr><tr><td>Ctrl+P</td><td>Tìm trang, gõ không dấu cũng được</td></tr><tr><td>Ctrl+K</td><td>Chèn liên kết</td></tr><tr><td>Ctrl+Shift+8 / 7 / 9</td><td>Danh sách gạch / số / checklist</td></tr><tr><td>Ctrl+Alt+1, 2, 3</td><td>Tiêu đề cấp 1, 2, 3 (Ctrl+Alt+0: văn bản)</td></tr><tr><td>Ctrl+L / E / R / J</td><td>Căn trái / giữa / phải / đều hai bên</td></tr><tr><td>Ctrl+Shift+E</td><td>Xuất PDF, HTML, Markdown, TXT</td></tr><tr><td>Ctrl+T</td><td>Mở Việc cần làm (lịch ngày / tuần / tháng)</td></tr><tr><td>Ctrl+\\</td><td>Ẩn hoặc hiện thanh bên</td></tr></tbody></table>
<p>Bấm ảnh đại diện ở thanh trên cùng để mở Cài đặt: đổi màu nhấn, nền gradient, sáng/tối và chế độ dịu mắt.</p>` };
const WELCOME = I18N_WELCOME[I18N.lang] || I18N_WELCOME.vi;

// ---------- Khởi động ----------
(async () => {
  const s = await db.getSettings().catch(() => ({}));
  if (!s.profile) Theme.overrideBar(Profile.OB_BAR);
  Theme.init(s.theme || (s.profile ? { accent: Theme.CLASSIC } : null));   // người dùng cũ chưa từng đổi màu thì giữ màu tím quen thuộc
  const sw = ls.get('sw', null);
  if (sw) document.documentElement.style.setProperty('--sw', sw);
  setCollapsed(ls.get('collapsed', false), false);
  for (const m of await db.list()) pages[m.id] = m;
  Profile.load(s.profile);
  // Lần đầu mở app (chưa có hồ sơ): màn hình chào, nhập tên, chọn giao diện
  if (!s.profile) await Profile.onboard();
  if (!Object.keys(pages).length && !s.welcomed) {
    const m = { id: uid(), parent: null, type: 'text', title: WELCOME.title, created: Date.now(), updated: Date.now(), order: 0, pinned: false, text: '' };
    pages[m.id] = m;
    await db.save(m, WELCOME.html);
  }
  if (!s.welcomed) db.setSettings({ welcomed: true });
  await tk.init();
  const last = ls.get('last', null);
  const first = pages[last] || kids(null)[0];
  const pair = (ls.get('pair', null) || []).filter(id => pages[id]), two = pair.length === 2 && pair[0] !== pair[1];
  if (last === '@tasks') { if (two) back = pair; openTasks(); } else if (two && pair.includes(last)) openPair(...pair, last); else if (first) await open(first.id); else showEmpty();
  checkNews(!s.profile);
  if (!s.profile) setTimeout(Tour.start, 700);   // người mới: chỉ từng chỗ sau khi đã thấy app
})();
