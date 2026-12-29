// Trang vẽ: bảng trắng vô hạn (kiểu Freeform). Mọi thứ là đối tượng vector lưu trong JSON.
// hooks: onChange(), active() -> bool, pickImage() -> Promise<File|null>, toast(msg)
// Đồ đã chép, dùng chung cho mọi bảng vẽ đang mở: chép ở bảng này dán được sang bảng kia
let bdClip = null, bdCount = 0;
// Chấm nền: một lựa chọn chung cho mọi bảng vẽ, nhớ cho lần sau
const bdDots = {
  on: localStorage.getItem('np_bdots') !== '0',
  set(v) {
    this.on = v;
    try { localStorage.setItem('np_bdots', v ? '1' : '0'); } catch {}
    this.paint();
  },
  paint() {
    document.documentElement.classList.toggle('bd-plain', !this.on);
    document.querySelectorAll('[data-dots]').forEach(b => { b.classList.toggle('on', this.on); b.setAttribute('aria-pressed', this.on); b.title = this.on ? _t('Ẩn chấm nền') : _t('Hiện chấm nền'); });
  }
};
// Bản đồ nhỏ ở góc bảng vẽ: lựa chọn chung cho mọi bảng, nhớ cho lần sau
const bdMap = {
  on: localStorage.getItem('np_bmap') !== '0',
  set(v) {
    this.on = v;
    try { localStorage.setItem('np_bmap', v ? '1' : '0'); } catch {}
    this.paint();
  },
  boards: new Set(),
  paint() {
    document.querySelectorAll('[data-map]').forEach(b => { b.classList.toggle('on', this.on); b.setAttribute('aria-pressed', this.on); b.title = this.on ? _t('Ẩn bản đồ nhỏ') : _t('Hiện bản đồ nhỏ'); });
    this.boards.forEach(f => f());
  }
};
function createBoard(host, hooks) {
  const SHADOW = 'bdShadow' + ++bdCount;   // mỗi bảng một id, bảng đang ẩn không làm mất bóng của bảng kia
  const NS = 'http://www.w3.org/2000/svg';
  const INK = 'ink';
  const COLORS = [[INK, _t('Mực (theo giao diện)')], ['#8b8d98', _t('Xám')], ['#e5484d', _t('Đỏ')], ['#f76b15', 'Cam'], ['#f5b301', _t('Vàng')], ['#2f9e5b', _t('Xanh lá')], ['#12a594', _t('Xanh ngọc')], ['#0b84e0', _t('Xanh dương')], ['#6e56cf', _t('Tím')], ['#d6409f', _t('Hồng')]];
  const STICKY = [['#ffe58a', _t('Vàng')], ['#ffc4d6', _t('Hồng')], ['#c3f0c8', _t('Xanh lá')], ['#bfe1ff', _t('Xanh dương')], ['#e0ccff', _t('Tím')], ['#ffd2a8', 'Cam']];
  const PEN_W = [2, 4, 8, 14], HL_W = [14, 22, 34, 50], LINE_W = [1.5, 3, 5, 8], FS = [14, 18, 26, 38];
  const SHAPES = [['rect', 'square', _t('Chữ nhật')], ['round', 'roundsq', _t('Bo góc')], ['ellipse', 'circle', _t('Tròn')], ['tri', 'tri', _t('Tam giác')], ['diamond', 'diamond', _t('Thoi')]];
  const KEYS = { v: 'select', h: 'hand', p: 'pen', m: 'hl', e: 'eraser', r: 'shape', l: 'line', a: 'line', n: 'sticky', t: 'text', i: 'image' };
  const col = (c, exp) => (c === INK ? (exp ? '#1f1a2b' : 'var(--strong)') : c);
  const bid = () => Math.random().toString(36).slice(2, 10);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const f1 = n => Math.round(n * 10) / 10;
  const clone = o => JSON.parse(JSON.stringify(o));

  let style = { c: INK, pw: 1, hw: 1, lw: 1, fill: 'none', shape: 'rect', fs: 1, sticky: STICKY[0][0], ah: 'end', dash: false, fold: {} };
  try { style = { ...style, ...JSON.parse(localStorage.getItem('np_bstyle') || '{}') }; } catch {}
  const saveStyle = () => { try { localStorage.setItem('np_bstyle', JSON.stringify(style)); } catch {} };

  let items = [], assets = {}, view = { x: 0, y: 0, z: 1 };
  let sel = new Set(), tool = 'select', editing = null, drag = null, space = false;
  let marq = null, hoverTarget = null, eraserPos = null;
  let hist = [], hi = -1;
  const nodes = new Map();

  const TOOLS = [['select', 'cursor', _t('Chọn (V)')], ['hand', 'hand', _t('Kéo bảng (H, hoặc giữ Space)')], '|',
    ['pen', 'pen', _t('Bút (P)')], ['hl', 'marker', _t('Bút dạ quang (M)')], ['eraser', 'eraser', _t('Tẩy nét vẽ (E)')], '|',
    ['shape', 'square', _t('Hình khối (R)')], ['line', 'arrow', _t('Mũi tên nối (L)')], ['sticky', 'sticky', _t('Giấy note (N)')], ['text', 'text', _t('Chữ (T)')], ['image', 'image', _t('Ảnh (I)')], '|',
    ['undo', 'undo', _t('Hoàn tác (Ctrl+Z)')], ['redo', 'redo', _t('Làm lại (Ctrl+Y)')]];
  // Công cụ có bảng màu phía trên: đang chọn mà bấm lại nút đó thì ẩn / hiện bảng (nhớ riêng từng công cụ)
  const FOLDS = ['pen', 'hl', 'shape', 'line', 'sticky', 'text'];
  host.classList.add('board');
  host.innerHTML = `<svg class="bd-svg"><defs><filter id="${SHADOW}" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity=".2"/></filter></defs><g class="bd-world"><g class="bd-items"></g><g class="bd-ui"></g></g></svg>
    <div class="bd-eraser" hidden></div>
    <div class="bd-hint">${_t('Chọn công cụ ở thanh bên dưới để bắt đầu. Nhấp đúp vào chỗ trống để gõ chữ.')}<br>${_t('Giữ <b>Space</b> rồi kéo (hoặc lăn chuột) để di chuyển, <b>Ctrl + lăn chuột</b> để phóng to.')}</div>
    <div class="bd-insp" hidden></div>
    <div class="bd-tools">${TOOLS.map(t => (t === '|' ? '<span class="sep"></span>' : `<button data-tool="${t[0]}" title="${t[2]}${FOLDS.includes(t[0]) ? '\n' + _t('Bấm lại để ẩn hoặc hiện bảng màu') : ''}">${icon(t[1])}</button>`)).join('')}</div>
    <div class="bd-map" hidden title="${_t('Bấm hoặc kéo để đi tới chỗ đó')}"><canvas></canvas></div>
    <div class="bd-zoom"><button data-map>${icon('map')}</button><button data-dots>${icon('dots')}</button><span class="sep"></span><button data-z="out" title="${_t('Thu nhỏ (Ctrl+-)')}">${icon('minus')}</button><button data-z="fit" class="bd-zv" title="${_t('Vừa màn hình (Ctrl+0)')}">100%</button><button data-z="in" title="${_t('Phóng to (Ctrl+=)')}">${icon('plus')}</button></div>`;
  const svg = host.querySelector('.bd-svg'), world = host.querySelector('.bd-world');
  const layer = host.querySelector('.bd-items'), ui = host.querySelector('.bd-ui');
  const insp = host.querySelector('.bd-insp'), toolsEl = host.querySelector('.bd-tools'), zv = host.querySelector('.bd-zv'), hint = host.querySelector('.bd-hint'), eraserEl = host.querySelector('.bd-eraser');

  // Khung hẹp: thanh công cụ gọn lại, ô phóng to lên trên để không đè nhau
  new ResizeObserver(([e]) => { const w = e.contentRect.width; if (w) { host.classList.toggle('narrow', w < 960); host.classList.toggle('tiny', w < 500); paintMap(); } }).observe(host);

  // ---------- Hình học ----------
  const byId = id => items.find(i => i.id === id);
  const canAttach = it => it && it.t !== 'line' && it.t !== 'stroke';
  function box(it) {
    if (it.t === 'stroke') {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [x, y] of it.pts) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
      return { x: x0 - it.w / 2, y: y0 - it.w / 2, w: x1 - x0 + it.w, h: y1 - y0 + it.w };
    }
    if (it.t === 'line') { const [A, B] = ends(it); return { x: Math.min(A.x, B.x), y: Math.min(A.y, B.y), w: Math.abs(B.x - A.x) || 1, h: Math.abs(B.y - A.y) || 1 }; }
    return { x: it.x, y: it.y, w: it.w, h: it.h };
  }
  function centerOf(end) {
    const o = end.id && byId(end.id);
    if (o) { const b = box(o); return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }
    return { x: end.x || 0, y: end.y || 0 };
  }
  // Điểm trên viền đối tượng, theo hướng tới điểm "toward" (mũi tên bám vào viền, không đâm vào giữa)
  function clipTo(o, toward) {
    const b = box(o), c = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    const dx = toward.x - c.x, dy = toward.y - c.y;
    if (!dx && !dy) return c;
    const rx = b.w / 2, ry = b.h / 2;
    let t;
    if (o.t === 'shape' && o.k === 'ellipse') t = 1 / Math.hypot(dx / rx, dy / ry);
    else if (o.t === 'shape' && o.k === 'diamond') t = 1 / (Math.abs(dx) / rx + Math.abs(dy) / ry);
    else t = Math.min(rx / Math.abs(dx || 1e-9), ry / Math.abs(dy || 1e-9));
    const gap = 6 / Math.hypot(dx, dy);
    return { x: c.x + dx * (t + gap), y: c.y + dy * (t + gap) };
  }
  function ends(it) {
    const oa = it.a.id && byId(it.a.id), ob = it.b.id && byId(it.b.id);
    const ca = centerOf(it.a), cb = centerOf(it.b);
    return [oa ? clipTo(oa, cb) : ca, ob ? clipTo(ob, ca) : cb];
  }
  function segDist(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l2 = dx * dx + dy * dy;
    let t = l2 ? ((p.x - a[0]) * dx + (p.y - a[1]) * dy) / l2 : 0;
    t = clamp(t, 0, 1);
    return Math.hypot(p.x - a[0] - t * dx, p.y - a[1] - t * dy);
  }
  function hitItem(it, p, tol) {
    if (it.t === 'stroke') {
      const b = box(it);
      if (p.x < b.x - tol || p.x > b.x + b.w + tol || p.y < b.y - tol || p.y > b.y + b.h + tol) return false;
      const r = it.w / 2 + tol, P = it.pts;
      if (P.length === 1) return Math.hypot(p.x - P[0][0], p.y - P[0][1]) <= r;
      for (let i = 1; i < P.length; i++) if (segDist(p, P[i - 1], P[i]) <= r) return true;
      return false;
    }
    if (it.t === 'line') { const [A, B] = ends(it); return segDist(p, [A.x, A.y], [B.x, B.y]) <= it.w / 2 + tol; }
    const b = box(it);
    if (it.t === 'shape' && it.k === 'ellipse') {
      const rx = b.w / 2 + tol, ry = b.h / 2 + tol;
      return ((p.x - b.x - b.w / 2) / rx) ** 2 + ((p.y - b.y - b.h / 2) / ry) ** 2 <= 1;
    }
    return p.x >= b.x - tol && p.x <= b.x + b.w + tol && p.y >= b.y - tol && p.y <= b.y + b.h + tol;
  }
  function hitTest(p, filter) {
    const tol = 6 / view.z;
    for (let i = items.length - 1; i >= 0; i--) { const it = items[i]; if ((!filter || filter(it)) && hitItem(it, p, tol)) return it; }
    return null;
  }
  const union = bs => {
    if (!bs.length) return null;
    const x0 = Math.min(...bs.map(b => b.x)), y0 = Math.min(...bs.map(b => b.y));
    return { x: x0, y: y0, w: Math.max(...bs.map(b => b.x + b.w)) - x0, h: Math.max(...bs.map(b => b.y + b.h)) - y0 };
  };
  const selItems = () => items.filter(i => sel.has(i.id));
  const selBox = () => union(selItems().map(box));
  const bounds = () => union(items.map(box)) || { x: 0, y: 0, w: 400, h: 300 };
  // Khung bao toàn bảng, lưu tạm cho lúc lăn chuột phóng to / thu nhỏ (tính lại sau mỗi thay đổi)
  let bCache = null;
  const boundsC = () => bCache || (bCache = bounds());
  function simplify(pts, eps) {
    if (pts.length < 3) return pts;
    const keep = new Uint8Array(pts.length);
    keep[0] = keep[pts.length - 1] = 1;
    const stack = [[0, pts.length - 1]];
    while (stack.length) {
      const [s, e] = stack.pop();
      let md = 0, mi = -1;
      for (let i = s + 1; i < e; i++) { const d = segDist({ x: pts[i][0], y: pts[i][1] }, pts[s], pts[e]); if (d > md) { md = d; mi = i; } }
      if (md > eps) { keep[mi] = 1; stack.push([s, mi], [mi, e]); }
    }
    return pts.filter((_, i) => keep[i]).map(([x, y]) => [f1(x), f1(y)]);
  }
  function pathD(pts) {
    if (pts.length < 2) { const [x, y] = pts[0]; return `M${x} ${y}L${x + 0.01} ${y}`; }
    let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i], [nx, ny] = pts[i + 1];
      d += `Q${f1(x)} ${f1(y)} ${f1((x + nx) / 2)} ${f1((y + ny) / 2)}`;
    }
    const l = pts[pts.length - 1];
    return d + `L${f1(l[0])} ${f1(l[1])}`;
  }
  function shapePoints(it) {
    const { x, y, w, h } = it;
    if (it.k === 'tri') return [[x + w / 2, y], [x + w, y + h], [x, y + h]];
    if (it.k === 'diamond') return [[x + w / 2, y], [x + w, y + h / 2], [x + w / 2, y + h], [x, y + h / 2]];
    return null;
  }
  const lightFill = c => ['#f5b301', '#ffe58a'].includes(c);
  const shapeText = (it, exp) => (it.fill === 'solid' ? (lightFill(it.c) ? '#1f1a2b' : '#ffffff') : col(INK, exp));
  function headPts(P, Q, w) {
    const a = Math.atan2(P.y - Q.y, P.x - Q.x), L = Math.max(10, w * 4), s = 0.45;
    return [[P.x, P.y], [P.x - L * Math.cos(a - s), P.y - L * Math.sin(a - s)], [P.x - L * Math.cos(a + s), P.y - L * Math.sin(a + s)]];
  }

  // ---------- Vẽ ra SVG ----------
  function txHtml(it, exp) {
    const fs = it.fs || 18;
    const color = it.t === 'sticky' ? '#2b2236' : it.t === 'shape' ? shapeText(it, exp) : col(it.c, exp);
    const font = `font:${fs}px/1.3 'Segoe UI Variable Text','Segoe UI',system-ui,sans-serif;color:${color};white-space:pre-wrap;overflow-wrap:anywhere;outline:none;min-width:1ch;`;
    const tx = `<div class="bd-tx" xmlns="http://www.w3.org/1999/xhtml" style="${font}${it.t === 'shape' ? 'text-align:center;max-width:100%;' : ''}">${esc(it.text || '')}</div>`;
    if (it.t === 'shape') return `<div xmlns="http://www.w3.org/1999/xhtml" style="box-sizing:border-box;width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:8px;overflow:hidden">${tx}</div>`;
    if (it.t === 'sticky') return `<div xmlns="http://www.w3.org/1999/xhtml" style="box-sizing:border-box;width:100%;height:100%;padding:14px 16px;overflow:hidden">${tx}</div>`;
    return tx;
  }
  // Độ dày nét khi hiện trên màn hình: không mảnh hơn 1px dù thu nhỏ tới đâu (--mw đặt theo mức zoom). File xuất ra giữ đúng độ dày thật
  const swOf = (w, exp) => (exp ? w : `max(${w}px,var(--mw,0px))`);
  function svgOf(it, exp) {
    if (it.t === 'stroke') {
      return `<path d="${pathD(it.pts)}" style="fill:none;stroke:${col(it.c, exp)};stroke-width:${swOf(it.w, exp)};stroke-linecap:round;stroke-linejoin:round${it.hl ? ';stroke-opacity:.38' : ''}"/>`;
    }
    if (it.t === 'line') {
      const [A, B] = ends(it), c = col(it.c, exp);
      let s = `<line x1="${f1(A.x)}" y1="${f1(A.y)}" x2="${f1(B.x)}" y2="${f1(B.y)}" style="stroke:${c};stroke-width:${swOf(it.w, exp)};stroke-linecap:round${it.dash ? `;stroke-dasharray:${it.w * 3} ${it.w * 2.5}` : ''}"/>`;
      const head = pts => `<polygon points="${pts.map(p => p.map(f1).join(',')).join(' ')}" style="fill:${c};stroke:${c};stroke-width:${swOf(it.w, exp)};stroke-linejoin:round"/>`;
      if (it.ah === 'end' || it.ah === 'both') s += head(headPts(B, A, it.w));
      if (it.ah === 'both') s += head(headPts(A, B, it.w));
      return s;
    }
    const { x, y, w, h } = it;
    if (it.t === 'shape') {
      const c = col(it.c, exp);
      const st = `style="fill:${it.fill === 'none' ? 'none' : c};${it.fill === 'tint' ? 'fill-opacity:.16;' : ''}stroke:${c};stroke-width:${swOf(it.sw, exp)};stroke-linejoin:round"`;
      const pts = shapePoints(it);
      const sh = it.k === 'ellipse' ? `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}" ${st}/>`
        : pts ? `<polygon points="${pts.map(p => p.map(f1).join(',')).join(' ')}" ${st}/>`
        : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${it.k === 'round' ? Math.min(w, h) * 0.2 : 3}" ${st}/>`;
      return sh + `<foreignObject x="${x}" y="${y}" width="${w}" height="${h}">${txHtml(it, exp)}</foreignObject>`;
    }
    if (it.t === 'sticky') {
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" style="fill:${it.color}" filter="url(#${exp ? 'bdShadow' : SHADOW})"/><foreignObject x="${x}" y="${y}" width="${w}" height="${h}">${txHtml(it, exp)}</foreignObject>`;
    }
    if (it.t === 'text') return `<foreignObject x="${x}" y="${y}" width="${w}" height="${Math.max(h, 10)}" style="overflow:visible">${txHtml(it, exp)}</foreignObject>`;
    if (it.t === 'image') return `<image href="${assets[it.src] || ''}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
    return '';
  }
  function fitText(it, g) {
    const d = g.querySelector('.bd-tx'), fo = g.querySelector('foreignObject');
    if (!d || !fo) return;
    const h = Math.max((it.fs || 18) * 1.3, d.offsetHeight);
    fo.setAttribute('height', h);
    it.h = h;
  }
  function draw(it) {
    let g = nodes.get(it.id);
    if (!g) { g = document.createElementNS(NS, 'g'); g.dataset.id = it.id; nodes.set(it.id, g); layer.appendChild(g); }
    if (it.t === 'image' && g.firstChild) {
      const im = g.firstChild;
      im.setAttribute('x', it.x); im.setAttribute('y', it.y); im.setAttribute('width', it.w); im.setAttribute('height', it.h);
      return g;
    }
    if (editing === it.id) return g;
    g.innerHTML = svgOf(it);
    if (it.t === 'text') fitText(it, g);
    return g;
  }
  function renderAll() {
    const keep = new Set(items.map(i => i.id));
    for (const [id, g] of nodes) if (!keep.has(id)) { g.remove(); nodes.delete(id); }
    for (const it of items) layer.appendChild(draw(it));
    hint.hidden = items.length > 0;
    drawUI();
  }
  function redraw(list) {
    const ids = new Set(list.map(i => i.id));
    list.forEach(draw);
    for (const l of items) if (l.t === 'line' && !ids.has(l.id) && ((l.a.id && ids.has(l.a.id)) || (l.b.id && ids.has(l.b.id)))) draw(l);
    drawUI();
  }
  const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
  function handlePos(B, k) {
    return [k.includes('w') ? B.x : k.includes('e') ? B.x + B.w : B.x + B.w / 2, k.includes('n') ? B.y : k.includes('s') ? B.y + B.h : B.y + B.h / 2];
  }
  function drawUI() {
    const z = view.z, its = selItems();
    let s = '';
    for (const it of its) {
      if (it.t === 'line') continue;
      const b = box(it);
      s += `<rect class="bd-selbox" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" style="stroke-width:${1.5 / z}"/>`;
    }
    if (its.length === 1 && its[0].t === 'line') {
      const [A, B] = ends(its[0]);
      for (const P of [A, B]) s += `<circle class="bd-h" cx="${P.x}" cy="${P.y}" r="${6 / z}" style="stroke-width:${1.5 / z}"/>`;
    } else if (its.length && !editing) {
      const B = selBox();
      if (its.length > 1) s += `<rect class="bd-selall" x="${B.x}" y="${B.y}" width="${B.w}" height="${B.h}" style="stroke-width:${1 / z};stroke-dasharray:${4 / z} ${3 / z}"/>`;
      for (const k of HANDLES) { const [hx, hy] = handlePos(B, k); s += `<rect class="bd-h" x="${hx - 5 / z}" y="${hy - 5 / z}" width="${10 / z}" height="${10 / z}" rx="${2 / z}" style="stroke-width:${1.5 / z}"/>`; }
    }
    if (hoverTarget) { const b = box(hoverTarget); s += `<rect class="bd-hover" x="${b.x - 4 / z}" y="${b.y - 4 / z}" width="${b.w + 8 / z}" height="${b.h + 8 / z}" rx="${6 / z}" style="stroke-width:${2 / z}"/>`; }
    if (marq) s += `<rect class="bd-marq" x="${marq.x}" y="${marq.y}" width="${marq.w}" height="${marq.h}" style="stroke-width:${1 / z}"/>`;
    ui.innerHTML = s;
    paintEraser();
  }
  // Vòng tròn tẩy là lớp riêng nằm trên bảng: di tẩy chỉ dời lớp này, không phải vẽ lại các nét bên dưới
  function paintEraser() {
    eraserEl.hidden = !eraserPos || tool !== 'eraser';
    if (!eraserEl.hidden) eraserEl.style.transform = `translate(${eraserPos.x * view.z + view.x}px,${eraserPos.y * view.z + view.y}px)`;
  }
  function handleAt(p) {
    const its = selItems();
    if (!its.length || editing) return null;
    const r = 8 / view.z;
    if (its.length === 1 && its[0].t === 'line') {
      const [A, B] = ends(its[0]);
      if (Math.hypot(p.x - A.x, p.y - A.y) <= r) return 'a';
      if (Math.hypot(p.x - B.x, p.y - B.y) <= r) return 'b';
      return null;
    }
    const B = selBox();
    for (const k of HANDLES) { const [hx, hy] = handlePos(B, k); if (Math.abs(p.x - hx) <= r && Math.abs(p.y - hy) <= r) return k; }
    return null;
  }

  // ---------- Khung nhìn ----------
  function applyView() {
    world.setAttribute('transform', `translate(${view.x} ${view.y}) scale(${view.z})`);
    world.style.setProperty('--mw', 1 / view.z + 'px');
    paintMap();
    paintDots();
    const pc = view.z * 100;
    zv.textContent = (pc < 9.95 ? +pc.toFixed(pc < 1 ? 2 : 1) : Math.round(pc)) + '%';
    drawUI();
    if (editing) placeEditCaret();
  }
  // Chấm nền luôn hiện ở mọi mức zoom: thu nhỏ thì cứ cách một chấm lại mờ dần một chấm, nên không bao giờ dày đặc.
  // Mỗi ô nền có 4 chấm: 1 chấm giữ lại, 3 chấm xen kẽ (độ đậm --da)
  function paintDots() {
    let g = 24 * view.z;
    while (g < 16) g *= 2;
    const x = view.x + 12 * view.z - g, y = view.y + 12 * view.z - g;
    host.style.setProperty('--da', Math.min(100, (g - 16) / 8 * 100).toFixed(1) + '%');
    host.style.backgroundSize = `${2 * g}px ${2 * g}px`;
    host.style.backgroundPosition = [[x, y], [x + g, y], [x, y + g], [x + g, y + g]].map(p => `${p[0]}px ${p[1]}px`).join();
  }
  // Lướt êm tới chỗ mới thay vì nhảy: dùng cho bản đồ nhỏ (chuột nhích 1px là bảng đi vài chục px) và con lăn chuột (đi từng nấc).
  // Có gì khác đổi khung nhìn giữa chừng (phóng to, kéo bảng, mở trang khác) thì thôi lướt
  let glide = null;
  function glideTo(x, y) {
    if (Motion.reduced()) { view.x = x; view.y = y; applyView(); return; }
    if (glide && sameView(glide.at)) { glide.x = x; glide.y = y; return; }
    const g = glide = { x, y, at: { ...view }, t: performance.now() };
    const step = now => {
      if (glide !== g) return;
      if (!sameView(g.at)) { glide = null; return; }
      const k = 1 - Math.exp(-Math.min(50, Math.max(1, now - g.t)) / 45);
      g.t = now;
      view.x += (g.x - view.x) * k;
      view.y += (g.y - view.y) * k;
      const end = Math.hypot(g.x - view.x, g.y - view.y) < 0.4;
      if (end) { view.x = g.x; view.y = g.y; glide = null; }
      g.at = { ...view };
      applyView();
      if (!end) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const sameView = v => v.x === view.x && v.y === view.y && v.z === view.z;
  let viewT;
  function viewChanged() { clearTimeout(viewT); viewT = setTimeout(() => hooks.onChange(), 800); }
  const local = e => { const r = svg.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const toWorld = e => { const l = local(e); return { x: (l.x - view.x) / view.z, y: (l.y - view.y) / view.z }; };
  function zoomAt(f, cx, cy) {
    const z = clamp(view.z * f, minZoom(), 8), k = z / view.z;
    view.x = cx - (cx - view.x) * k;
    view.y = cy - (cy - view.y) * k;
    view.z = z;
    applyView();
    viewChanged();
  }
  const center = () => { const r = svg.getBoundingClientRect(); return { x: r.width / 2, y: r.height / 2 }; };
  const viewCenter = () => { const c = center(); return { x: (c.x - view.x) / view.z, y: (c.y - view.y) / view.z }; };
  let peek = null;   // { was: góc nhìn trước khi thu nhỏ, now: góc nhìn đã thu nhỏ }
  const peeking = () => !!peek && ['x', 'y', 'z'].every(k => view[k] === peek.now[k]);
  // Mức zoom vừa đủ thấy cả bảng. Thu nhỏ không có mức tối thiểu cố định: luôn thu được tới khi thấy hết
  // (thêm khoảng trống quanh), bảng rộng bao nhiêu cũng vậy
  function fitZoom(b, r) { const pad = Math.min(80, r.width * 0.1, r.height * 0.1); return Math.max(1e-4, Math.min((r.width - 2 * pad) / b.w, (r.height - 2 * pad) / b.h)); }
  function minZoom() {
    if (!items.length) return 0.1;
    const r = svg.getBoundingClientRect();
    return r.width ? Math.min(0.1, fitZoom(boundsC(), r) * 0.5) : 0.1;
  }
  // Vẽ lúc đang thu nhỏ / phóng to: nét, chữ, giấy note to theo mức zoom để trên màn hình trông như vẽ ở 100%
  const zsc = () => (Math.abs(view.z - 1) < 0.02 ? 1 : +(1 / view.z).toPrecision(3));
  const scOf = it => it.sc || 1;
  function fit(quiet) {
    const r = svg.getBoundingClientRect();
    if (!items.length) { view = { x: r.width / 2, y: r.height / 2, z: 1 }; applyView(); return; }
    const b = bounds();
    const z = Math.min(fitZoom(b, r), 1.5);
    view = { z, x: r.width / 2 - (b.x + b.w / 2) * z, y: r.height / 2 - (b.y + b.h / 2) * z };
    applyView();
    if (quiet !== true) viewChanged();
  }
  function placeEditCaret() {}

  // ---------- Lịch sử hoàn tác ----------
  function commit() {
    const s = JSON.stringify(items);
    if (hist[hi] === s) return;
    hist = hist.slice(0, hi + 1);
    hist.push(s);
    bCache = null;
    mapThumb = null;
    if (hist.length > 150) hist.shift();
    hi = hist.length - 1;
    hint.hidden = items.length > 0;
    hooks.onChange();
  }
  function restore(i) {
    hi = i;
    items = JSON.parse(hist[hi]);
    bCache = null;
    mapThumb = null;
    for (const id of [...sel]) if (!byId(id)) sel.delete(id);
    renderAll();
    renderInsp();
    hooks.onChange();
  }
  const undo = () => { if (editing) finishEdit(); if (hi > 0) restore(hi - 1); };
  const redo = () => { if (hi < hist.length - 1) restore(hi + 1); };

  // ---------- Thao tác trên đối tượng ----------
  function removeItems(ids) {
    ids = new Set(ids);
    const freed = [];
    for (const l of items) {
      if (l.t !== 'line' || ids.has(l.id)) continue;
      const a = l.a.id && ids.has(l.a.id), b = l.b.id && ids.has(l.b.id);
      if (!a && !b) continue;
      const [A, B] = ends(l);
      if (a) l.a = { x: A.x, y: A.y };
      if (b) l.b = { x: B.x, y: B.y };
      freed.push(l);
    }
    items = items.filter(i => !ids.has(i.id));
    // Chỉ gỡ đúng những thứ bị xoá, không vẽ lại cả bảng (bảng nhiều nét mà vẽ lại hết thì tẩy bị giật)
    for (const id of ids) {
      sel.delete(id);
      const g = nodes.get(id);
      if (g) { g.remove(); nodes.delete(id); }
    }
    freed.forEach(draw);
    hint.hidden = items.length > 0;
    drawUI();
  }
  function del() { if (!sel.size) return; removeItems([...sel]); commit(); renderInsp(); }
  function copy() {
    const its = selItems();
    if (!its.length) return false;
    const used = new Set(its.filter(i => i.t === 'image').map(i => i.src));
    bdClip = { items: clone(its), assets: Object.fromEntries([...used].map(k => [k, assets[k]])), n: 0 };
    return true;
  }
  function pasteClip(src = bdClip) {
    if (!src) return;
    src.n = (src.n || 0) + 1;
    const d = 24 * src.n / view.z, map = {};
    src.items.forEach(i => (map[i.id] = bid()));
    Object.assign(assets, src.assets);
    const fresh = clone(src.items).map(it => {
      it.id = map[it.id];
      if (it.t === 'stroke') it.pts = it.pts.map(([x, y]) => [x + d, y + d]);
      else if (it.t === 'line') {
        for (const k of ['a', 'b']) {
          const e = it[k];
          if (e.id) { if (map[e.id]) e.id = map[e.id]; else if (!byId(e.id)) it[k] = { x: 0, y: 0 }; }
          else { e.x += d; e.y += d; }
        }
      } else { it.x += d; it.y += d; }
      return it;
    });
    items.push(...fresh);
    sel = new Set(fresh.map(i => i.id));
    renderAll();
    commit();
    renderInsp();
  }
  function duplicate() { const keep = bdClip; if (copy()) { const c = bdClip; bdClip = keep; pasteClip(c); } }
  function order(where) {
    const its = selItems();
    if (!its.length) return;
    const rest = items.filter(i => !sel.has(i.id));
    items = where === 'front' ? [...rest, ...its] : [...its, ...rest];
    renderAll();
    commit();
  }
  function applyMove(it, o, dx, dy) {
    if (it.t === 'stroke') it.pts = o.pts.map(([x, y]) => [x + dx, y + dy]);
    else if (it.t === 'line') {
      if (!it.a.id) it.a = { x: o.a.x + dx, y: o.a.y + dy };
      if (!it.b.id) it.b = { x: o.b.x + dx, y: o.b.y + dy };
    } else { it.x = o.x + dx; it.y = o.y + dy; }
  }
  function resizeTo(d, p, shift) {
    const B = d.B0, k = d.h;
    let x0 = B.x, y0 = B.y, x1 = B.x + B.w, y1 = B.y + B.h;
    if (k.includes('w')) x0 = Math.min(p.x, x1 - 4);
    if (k.includes('e')) x1 = Math.max(p.x, x0 + 4);
    if (k.includes('n')) y0 = Math.min(p.y, y1 - 4);
    if (k.includes('s')) y1 = Math.max(p.y, y0 + 4);
    const lock = shift || d.orig.some(o => o.t === 'image');
    if (lock && k.length === 2) {
      const s = Math.max((x1 - x0) / B.w, (y1 - y0) / B.h);
      if (k.includes('w')) x0 = x1 - B.w * s; else x1 = x0 + B.w * s;
      if (k.includes('n')) y0 = y1 - B.h * s; else y1 = y0 + B.h * s;
    }
    const sx = (x1 - x0) / (B.w || 1), sy = (y1 - y0) / (B.h || 1);
    const map = (x, y) => [x0 + (x - B.x) * sx, y0 + (y - B.y) * sy];
    for (const o of d.orig) {
      const it = byId(o.id);
      if (!it) continue;
      if (it.t === 'stroke') it.pts = o.pts.map(([x, y]) => map(x, y));
      else if (it.t === 'line') {
        if (!o.a.id) { const [x, y] = map(o.a.x, o.a.y); it.a = { x, y }; }
        if (!o.b.id) { const [x, y] = map(o.b.x, o.b.y); it.b = { x, y }; }
      } else {
        [it.x, it.y] = map(o.x, o.y);
        it.w = Math.max(8, o.w * sx);
        if (it.t === 'text') { if (k.length === 2) it.fs = clamp(o.fs * sx, 8, 200); }
        else it.h = Math.max(8, o.h * sy);
      }
    }
    redraw(d.orig.map(o => byId(o.id)).filter(Boolean));
  }
  // Hai đoạn thẳng a-b và c-d cách nhau không quá r
  function segNear(a, b, c, d, r) {
    const P = q => ({ x: q[0], y: q[1] });
    if (segDist(P(a), c, d) <= r || segDist(P(b), c, d) <= r || segDist(P(c), a, b) <= r || segDist(P(d), a, b) <= r) return true;
    const side = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
    return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  }
  // Tẩy mọi nét nằm trên quãng đường vừa di từ d.at tới p, nên di nhanh cũng không bỏ sót nét ở giữa
  function eraseTo(d, p) {
    const a = [d.at.x, d.at.y], b = [p.x, p.y], tol = 10 / view.z;
    d.at = p;
    const x0 = Math.min(a[0], b[0]) - tol, x1 = Math.max(a[0], b[0]) + tol, y0 = Math.min(a[1], b[1]) - tol, y1 = Math.max(a[1], b[1]) + tol;
    const hit = [];
    for (const it of items) {
      if (it.t !== 'stroke') continue;
      let B = d.boxes.get(it);   // khung bao của nét, tính một lần cho cả lượt tẩy
      if (!B) d.boxes.set(it, B = box(it));
      if (B.x > x1 || B.x + B.w < x0 || B.y > y1 || B.y + B.h < y0) continue;
      const P = it.pts, r = it.w / 2 + tol;
      let on = P.length === 1 && segNear(a, b, P[0], P[0], r);
      for (let i = 1; i < P.length && !on; i++) on = segNear(a, b, P[i - 1], P[i], r);
      if (on) hit.push(it.id);
    }
    if (!hit.length) return;
    removeItems(hit);
    d.removed = true;
  }
  async function fileToData(file, max = 2000) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return { data: /png|gif|webp/.test(file.type) ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.88), w: c.width, h: c.height };
    } finally { URL.revokeObjectURL(url); }
  }
  async function addImage(file, at) {
    if (!file) return;
    let r;
    try { r = await fileToData(file); } catch { hooks.toast(_t('Không đọc được ảnh này')); return; }
    const key = 'a' + bid();
    assets[key] = hooks.saveAsset ? await hooks.saveAsset(r.data) : r.data;   // file riêng, bảng chỉ giữ đường dẫn
    const s = Math.min(1, 560 / view.z / r.w, 420 / view.z / r.h);
    const w = r.w * s, h = r.h * s;
    const it = { id: bid(), t: 'image', x: at.x - w / 2, y: at.y - h / 2, w, h, src: key };
    items.push(it);
    draw(it);
    sel = new Set([it.id]);
    setTool('select');
    commit();
  }

  // ---------- Sửa chữ trong hình / giấy note / ô chữ ----------
  function startEdit(id, isNew) {
    const it = byId(id);
    if (!it || !['shape', 'sticky', 'text'].includes(it.t)) return;
    if (editing) finishEdit();
    editing = id;
    sel = new Set([id]);
    drawUI();
    const g = nodes.get(id), d = g.querySelector('.bd-tx');
    d.contentEditable = 'plaintext-only';
    d.focus();
    const r = document.createRange();
    r.selectNodeContents(d);
    if (isNew) r.collapse(false);
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    d.oninput = () => { if (it.t === 'text') { fitText(it, g); } drawUI(); };
    d.onkeydown = e => {
      e.stopPropagation();
      if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); d.blur(); }
    };
    d.onblur = () => finishEdit();
    renderInsp();
  }
  function finishEdit() {
    if (!editing) return;
    const id = editing;
    editing = null;
    const it = byId(id), g = nodes.get(id), d = g && g.querySelector('.bd-tx');
    if (d) { d.onblur = d.oninput = d.onkeydown = null; d.contentEditable = 'false'; }
    if (!it) return;
    it.text = (d ? d.innerText : it.text || '').replace(/\n+$/, '');
    if (it.t === 'text' && !it.text.trim()) removeItems([id]);
    else draw(it);
    getSelection().removeAllRanges();
    commit();
    drawUI();
    renderInsp();
  }

  // ---------- Công cụ ----------
  const CURSOR = { select: '', hand: 'grab', pen: 'crosshair', hl: 'crosshair', eraser: 'none', shape: 'crosshair', line: 'crosshair', sticky: 'copy', text: 'text', image: 'copy' };
  const setCursor = c => (svg.style.cursor = c ?? (space ? 'grab' : CURSOR[tool]));
  function setTool(t) {
    if (t === 'image') { hooks.pickImage().then(f => f && addImage(f, viewCenter())); return; }
    if (t === 'undo') return undo();
    if (t === 'redo') return redo();
    if (editing) finishEdit();
    tool = t;
    if (t !== 'select' && t !== 'hand') sel.clear();
    eraserPos = null;
    hoverTarget = null;
    toolsEl.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === t));
    paintFold();
    toolsEl.querySelector('[data-tool=shape]').innerHTML = icon(SHAPES.find(s => s[0] === style.shape)?.[1] || 'square');
    setCursor();
    drawUI();
    renderInsp();
  }
  // Nút công cụ đang ẩn bảng màu có chấm nhỏ mang màu đang dùng, để vẫn biết mình vẽ màu gì
  function paintFold() {
    toolsEl.querySelectorAll('[data-tool]').forEach(b => {
      const k = b.dataset.tool, f = !!style.fold?.[k];
      b.classList.toggle('fold', f);
      if (f) b.style.setProperty('--dot', k === 'sticky' ? style.sticky : style.c === INK ? 'var(--strong)' : style.c);
    });
  }
  toolsEl.addEventListener('click', e => {
    const b = e.target.closest('[data-tool]');
    if (!b) return;
    const t = b.dataset.tool;
    if (t === tool && FOLDS.includes(t) && !sel.size && !editing) {
      style.fold = { ...style.fold, [t]: !style.fold?.[t] };
      saveStyle();
      paintFold();
      renderInsp();
      return;
    }
    setTool(t);
  });
  host.querySelector('[data-dots]').onclick = () => bdDots.set(!bdDots.on);
  bdDots.paint();
  host.querySelector('[data-map]').onclick = () => bdMap.set(!bdMap.on);

  // ---------- Bản đồ nhỏ ----------
  // Ảnh thu nhỏ cả bảng vẽ bằng canvas (lưu tạm, chỉ vẽ lại khi bảng đổi); khung màu nhấn là phần đang xem.
  // Chỉ hiện khi bảng to hơn màn hình. Bấm / kéo trên bản đồ để đi tới chỗ đó
  const mapEl = host.querySelector('.bd-map'), mapCv = mapEl.querySelector('canvas');
  let mapThumb = null, mapRaf = 0, mapGeo = null;
  function paintMap() { if (!mapRaf) mapRaf = requestAnimationFrame(() => { mapRaf = 0; drawMap(); }); }
  bdMap.boards.add(paintMap);
  bdMap.paint();
  function drawMap() {
    const r = svg.getBoundingClientRect();
    let show = bdMap.on && items.length > 0 && r.width > 0 && !host.classList.contains('tiny');
    const B = show ? boundsC() : null;
    if (show) { const x = B.x * view.z + view.x, y = B.y * view.z + view.y; show = x < -2 || y < -2 || x + B.w * view.z > r.width + 2 || y + B.h * view.z > r.height + 2; }
    mapEl.hidden = !show;
    if (!show) return;
    const cs = getComputedStyle(host), ink = cs.getPropertyValue('--strong').trim() || '#222', acc = cs.getPropertyValue('--acc').trim() || '#555';
    const pad = Math.max(B.w, B.h) * 0.06, W0 = { x: B.x - pad, y: B.y - pad, w: B.w + 2 * pad, h: B.h + 2 * pad };
    const MW = 190, MH = Math.round(Math.min(150, Math.max(70, MW * W0.h / W0.w))), dpr = devicePixelRatio || 1;
    const s = Math.min(MW / W0.w, MH / W0.h), ox = (MW - W0.w * s) / 2 - W0.x * s, oy = (MH - W0.h * s) / 2 - W0.y * s;
    mapGeo = { s, ox, oy };
    const key = [MW, MH, dpr, ink].join();
    if (!mapThumb || mapThumb.key !== key) mapThumb = { key, cv: thumb(MW, MH, dpr, s, ox, oy, ink) };
    mapCv.width = MW * dpr; mapCv.height = MH * dpr;
    mapCv.style.width = MW + 'px'; mapCv.style.height = MH + 'px';
    const g = mapCv.getContext('2d');
    g.drawImage(mapThumb.cv, 0, 0);
    g.scale(dpr, dpr);
    const vx = -view.x / view.z * s + ox, vy = -view.y / view.z * s + oy, vw = r.width / view.z * s, vh = r.height / view.z * s;
    g.fillStyle = acc; g.globalAlpha = 0.12; g.fillRect(vx, vy, vw, vh);
    g.globalAlpha = 1; g.strokeStyle = acc; g.lineWidth = 1.5; g.strokeRect(vx + 0.75, vy + 0.75, Math.max(2, vw - 1.5), Math.max(2, vh - 1.5));
  }
  function thumb(MW, MH, dpr, s, ox, oy, ink) {
    const cv = document.createElement('canvas');
    cv.width = MW * dpr; cv.height = MH * dpr;
    const g = cv.getContext('2d');
    g.scale(dpr, dpr);
    g.lineCap = g.lineJoin = 'round';
    const X = x => x * s + ox, Y = y => y * s + oy, C = c => (c === INK ? ink : c);
    for (const it of items) {
      g.globalAlpha = 1;
      if (it.t === 'stroke') {
        const p = it.pts, step = Math.max(1, Math.floor(p.length / 60));
        g.strokeStyle = C(it.c); g.globalAlpha = it.hl ? 0.38 : 1; g.lineWidth = Math.max(0.8, it.w * s);
        g.beginPath(); g.moveTo(X(p[0][0]), Y(p[0][1]));
        for (let i = step; i < p.length; i += step) g.lineTo(X(p[i][0]), Y(p[i][1]));
        g.lineTo(X(p[p.length - 1][0]), Y(p[p.length - 1][1]));
        g.stroke();
      } else if (it.t === 'line') {
        const [A, B] = ends(it);
        g.strokeStyle = C(it.c); g.lineWidth = Math.max(0.8, it.w * s);
        g.beginPath(); g.moveTo(X(A.x), Y(A.y)); g.lineTo(X(B.x), Y(B.y)); g.stroke();
      } else {
        const b = box(it), x = X(b.x), y = Y(b.y), w = Math.max(1, b.w * s), h = Math.max(1, b.h * s);
        if (it.t === 'sticky') { g.fillStyle = it.color; g.fillRect(x, y, w, h); }
        else if (it.t === 'shape') { g.fillStyle = g.strokeStyle = C(it.c); if (it.fill !== 'none') { g.globalAlpha = it.fill === 'tint' ? 0.2 : 1; g.fillRect(x, y, w, h); g.globalAlpha = 1; } g.lineWidth = Math.max(0.8, it.sw * s); g.strokeRect(x, y, w, h); }
        else if (it.t === 'image') { g.fillStyle = ink; g.globalAlpha = 0.25; g.fillRect(x, y, w, h); }
        else { g.fillStyle = C(it.c); g.globalAlpha = 0.45; g.fillRect(x, y + h * 0.3, w, Math.max(1, h * 0.4)); }
      }
    }
    return cv;
  }
  function mapGo(e) {
    if (!mapGeo) return;
    const m = mapCv.getBoundingClientRect(), r = svg.getBoundingClientRect();
    const wx = (e.clientX - m.left - mapGeo.ox) / mapGeo.s, wy = (e.clientY - m.top - mapGeo.oy) / mapGeo.s;
    glideTo(r.width / 2 - wx * view.z, r.height / 2 - wy * view.z);
  }
  let mapDrag = false;
  mapEl.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    try { mapEl.setPointerCapture(e.pointerId); } catch {}
    mapDrag = true; mapEl.classList.add('drag'); mapGo(e);
  });
  mapEl.addEventListener('pointermove', e => { if (mapDrag) mapGo(e); });
  const mapUp = () => { if (!mapDrag) return; mapDrag = false; mapEl.classList.remove('drag'); viewChanged(); };
  mapEl.addEventListener('pointerup', mapUp);
  mapEl.addEventListener('pointercancel', mapUp);
  mapEl.addEventListener('wheel', e => e.stopPropagation());
  paintFold();
  host.querySelector('.bd-zoom').addEventListener('click', e => {
    const b = e.target.closest('[data-z]');
    if (!b) return;
    const c = center();
    if (b.dataset.z === 'in') zoomAt(1.25, c.x, c.y);
    else if (b.dataset.z === 'out') zoomAt(0.8, c.x, c.y);
    else fit();
  });
  host.querySelector('.bd-zv').addEventListener('dblclick', () => { const c = center(); zoomAt(1 / view.z, c.x, c.y); });

  // ---------- Bảng thuộc tính (màu, cỡ nét, kiểu hình…) ----------
  function renderInsp() {
    const its = selItems();
    const ctx = editing ? 'sel' : its.length ? 'sel' : tool;
    const kinds = new Set(its.map(i => i.t));
    const on = { color: 0, sticky: 0, width: 0, fill: 0, kind: 0, arrow: 0, font: 0, acts: 0 };
    if (ctx === 'sel') {
      on.acts = 1;
      on.color = [...kinds].some(k => k !== 'sticky' && k !== 'image');
      on.sticky = kinds.has('sticky');
      on.width = kinds.has('stroke') || kinds.has('line') || kinds.has('shape');
      on.fill = on.kind = kinds.has('shape');
      on.arrow = kinds.has('line');
      on.font = kinds.has('text') || kinds.has('shape') || kinds.has('sticky');
    } else if (style.fold?.[ctx]) { /* người dùng đã ẩn bảng màu của công cụ này */ }
    else if (ctx === 'pen' || ctx === 'hl') on.color = on.width = 1;
    else if (ctx === 'shape') on.kind = on.color = on.fill = on.width = 1;
    else if (ctx === 'line') on.color = on.width = on.arrow = 1;
    else if (ctx === 'sticky') on.sticky = 1;
    else if (ctx === 'text') on.color = on.font = 1;
    const first = t => its.find(i => (Array.isArray(t) ? t.includes(i.t) : i.t === t));
    const cur = {
      c: first(['stroke', 'line', 'shape', 'text'])?.c ?? style.c,
      sticky: first('sticky')?.color ?? style.sticky,
      fill: first('shape')?.fill ?? style.fill,
      kind: first('shape')?.k ?? style.shape,
      ah: first('line')?.ah ?? style.ah,
      dash: first('line') ? !!first('line').dash : style.dash
    };
    const wi = (() => {
      const it = first(['stroke', 'line', 'shape']);
      if (!it) return ctx === 'pen' ? style.pw : ctx === 'hl' ? style.hw : style.lw;
      const arr = it.t === 'stroke' ? (it.hl ? HL_W : PEN_W) : LINE_W, v = (it.t === 'shape' ? it.sw : it.w) / scOf(it);
      return arr.reduce((bi, x, i) => (Math.abs(x - v) < Math.abs(arr[bi] - v) ? i : bi), 0);
    })();
    const fi = (() => { const it = first(['text', 'shape', 'sticky']); if (!it) return style.fs; const f = it.fs / scOf(it); return FS.reduce((bi, x, i) => (Math.abs(x - f) < Math.abs(FS[bi] - f) ? i : bi), 0); })();
    const groups = [];
    if (on.kind) groups.push(SHAPES.map(([k, ic, t]) => `<button data-a="kind" data-v="${k}" class="${cur.kind === k ? 'on' : ''}" title="${t}">${icon(ic)}</button>`).join(''));
    if (on.color) groups.push(COLORS.map(([c, t]) => `<button data-a="color" data-v="${c}" class="bd-sw${cur.c === c ? ' on' : ''}" title="${t}"><i style="background:${c === INK ? 'var(--strong)' : c}"></i></button>`).join(''));
    if (on.sticky) groups.push(STICKY.map(([c, t]) => `<button data-a="sticky" data-v="${c}" class="bd-sw sq${cur.sticky === c ? ' on' : ''}" title="${_t('Giấy {c}', { c: t })}"><i style="background:${c}"></i></button>`).join(''));
    if (on.fill) groups.push([['none', _t('Không tô')], ['tint', _t('Tô nhạt')], ['solid', _t('Tô đặc')]].map(([v, t]) => `<button data-a="fill" data-v="${v}" class="bd-fill ${v}${cur.fill === v ? ' on' : ''}" title="${t}"><i></i></button>`).join(''));
    if (on.width) groups.push([0, 1, 2, 3].map(i => `<button data-a="width" data-v="${i}" class="bd-w${wi === i ? ' on' : ''}" title="${_t(['Cỡ nét nhỏ', 'Cỡ nét vừa', 'Cỡ nét lớn', 'Cỡ nét rất lớn'][i])}"><i style="height:${[2, 3.5, 6, 9][i]}px"></i></button>`).join(''));
    if (on.arrow) groups.push([['none', 'ahNone', _t('Không mũi tên')], ['end', 'ahEnd', _t('Mũi tên một đầu')], ['both', 'ahBoth', _t('Mũi tên hai đầu')]].map(([v, ic, t]) => `<button data-a="arrow" data-v="${v}" class="${cur.ah === v ? 'on' : ''}" title="${t}">${icon(ic)}</button>`).join('') + `<button data-a="dash" class="${cur.dash ? 'on' : ''}" title="${_t('Nét đứt')}">${icon('dash')}</button>`);
    if (on.font) groups.push(['S', 'M', 'L', 'XL'].map((t, i) => `<button data-a="font" data-v="${i}" class="bd-fs${fi === i ? ' on' : ''}" title="${_t('Cỡ chữ')}">${t}</button>`).join(''));
    if (on.acts) groups.push(`<button data-a="front" title="${_t('Đưa lên trên cùng (Ctrl+])')}">${icon('front')}</button><button data-a="back" title="${_t('Đưa xuống dưới cùng (Ctrl+[)')}">${icon('back')}</button><button data-a="dup" title="${_t('Nhân bản (Ctrl+D)')}">${icon('copy')}</button><button data-a="del" class="dz" title="${_t('Xóa (Delete)')}">${icon('trash')}</button>`);
    insp.innerHTML = groups.map(g => `<div class="bd-g">${g}</div>`).join('<span class="sep"></span>');
    insp.hidden = !groups.length;
  }
  insp.addEventListener('mousedown', e => e.preventDefault());
  insp.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const a = b.dataset.a, v = b.dataset.v;
    if (a === 'front' || a === 'back') return order(a);
    if (a === 'dup') return duplicate();
    if (a === 'del') { if (editing) finishEdit(); return del(); }
    // Ghi nhớ lựa chọn cho lần vẽ sau
    if (a === 'color') style.c = v;
    if (a === 'sticky') style.sticky = v;
    if (a === 'fill') style.fill = v;
    if (a === 'kind') style.shape = v;
    if (a === 'arrow') style.ah = v;
    if (a === 'dash') style.dash = !(b.classList.contains('on'));
    if (a === 'font') style.fs = +v;
    if (a === 'width') { if (tool === 'pen') style.pw = +v; else if (tool === 'hl') style.hw = +v; else style.lw = +v; }
    saveStyle();
    const its = selItems();
    if (its.length) {
      for (const it of its) {
        if (a === 'color' && ['stroke', 'line', 'shape', 'text'].includes(it.t)) it.c = v;
        if (a === 'sticky' && it.t === 'sticky') it.color = v;
        if (a === 'fill' && it.t === 'shape') it.fill = v;
        if (a === 'kind' && it.t === 'shape') it.k = v;
        if (a === 'arrow' && it.t === 'line') it.ah = v;
        if (a === 'dash' && it.t === 'line') it.dash = style.dash || undefined;
        if (a === 'font' && ['text', 'shape', 'sticky'].includes(it.t)) it.fs = FS[+v] * scOf(it);
        if (a === 'width') {
          if (it.t === 'stroke') it.w = (it.hl ? HL_W : PEN_W)[+v] * scOf(it);
          if (it.t === 'line') it.w = LINE_W[+v] * scOf(it);
          if (it.t === 'shape') it.sw = LINE_W[+v] * scOf(it);
        }
      }
      const wasEditing = editing;
      if (wasEditing) finishEdit();
      redraw(its);
      commit();
    }
    if (a === 'kind') toolsEl.querySelector('[data-tool=shape]').innerHTML = icon(SHAPES.find(s => s[0] === v)[1]);
    paintFold();
    renderInsp();
  });

  // ---------- Chuột / bút ----------
  svg.addEventListener('pointerdown', e => {
    if (e.target.closest && e.target.closest('.bd-tx[contenteditable="plaintext-only"]')) return;
    if (editing) finishEdit();
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    if (e.button === 2) return;
    glide = null;   // chạm vào bảng là dừng lướt
    svg.setPointerCapture(e.pointerId);
    const p = toWorld(e);
    if (e.button === 1 || space || tool === 'hand') {
      drag = { mode: 'pan', sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y };
      setCursor('grabbing');
      return;
    }
    host.classList.add('bd-busy');   // đang vẽ / kéo: bảng màu mờ đi cho khỏi che, nhấc bút lên thì hiện lại
    if (tool === 'select') {
      const h = handleAt(p);
      if (h === 'a' || h === 'b') { drag = { mode: 'lineEnd', it: selItems()[0], end: h }; return; }
      if (h) { drag = { mode: 'resize', h, B0: selBox(), orig: clone(selItems()) }; return; }
      const hit = hitTest(p);
      if (hit) {
        if (e.shiftKey) { sel.has(hit.id) ? sel.delete(hit.id) : sel.add(hit.id); }
        else if (!sel.has(hit.id)) sel = new Set([hit.id]);
        drag = { mode: 'move', p0: p, orig: clone(selItems()), moved: false };
      } else {
        if (!e.shiftKey) sel.clear();
        drag = { mode: 'marquee', p0: p, base: new Set(sel) };
      }
      drawUI();
      renderInsp();
      return;
    }
    if (tool === 'pen' || tool === 'hl') {
      const sc = zsc(), it = { id: bid(), t: 'stroke', pts: [[p.x, p.y]], c: style.c, w: (tool === 'hl' ? HL_W[style.hw] : PEN_W[style.pw]) * sc };
      if (sc !== 1) it.sc = sc;
      if (tool === 'hl') it.hl = true;
      items.push(it);
      draw(it);
      hint.hidden = true;
      drag = { mode: 'draw', it };
      return;
    }
    if (tool === 'eraser') { drag = { mode: 'erase', removed: false, at: p, boxes: new Map() }; eraseTo(drag, p); return; }
    if (tool === 'shape') {
      const sc = zsc(), it = { id: bid(), t: 'shape', k: style.shape, x: p.x, y: p.y, w: 0, h: 0, c: style.c, fill: style.fill, sw: LINE_W[style.lw] * sc, fs: FS[style.fs] * sc, text: '' };
      if (sc !== 1) it.sc = sc;
      items.push(it);
      hint.hidden = true;
      drag = { mode: 'shape', it, p0: p };
      return;
    }
    if (tool === 'line') {
      const tgt = hitTest(p, canAttach);
      const sc = zsc(), it = { id: bid(), t: 'line', a: tgt ? { id: tgt.id } : { x: p.x, y: p.y }, b: { x: p.x, y: p.y }, c: style.c, w: LINE_W[style.lw] * sc, ah: style.ah };
      if (sc !== 1) it.sc = sc;
      if (style.dash) it.dash = true;
      items.push(it);
      hint.hidden = true;
      drag = { mode: 'line', it };
      return;
    }
    if (tool === 'sticky') {
      const sc = zsc(), s = 220 * sc;
      const it = { id: bid(), t: 'sticky', x: p.x - s / 2, y: p.y - s / 2, w: s, h: s, color: style.sticky, fs: (FS[1] + 2) * sc, text: '' };
      if (sc !== 1) it.sc = sc;
      items.push(it);
      draw(it);
      setTool('select');
      commit();
      startEdit(it.id, true);
      e.preventDefault();
      return;
    }
    if (tool === 'text') { e.preventDefault(); newText(p); return; }
  });
  function newText(p) {
    const hit = hitTest(p, i => ['text', 'shape', 'sticky'].includes(i.t));
    if (hit) { setTool('select'); startEdit(hit.id); return; }
    const sc = zsc(), fs = (FS[style.fs] + 2) * sc;
    const it = { id: bid(), t: 'text', x: p.x, y: p.y - fs * 0.65, w: 320 * sc, h: fs * 1.3, c: style.c, fs, text: '' };
    if (sc !== 1) it.sc = sc;
    items.push(it);
    draw(it);
    hint.hidden = true;
    setTool('select');
    setTimeout(() => startEdit(it.id, true));
  }
  svg.addEventListener('pointermove', e => {
    const p = toWorld(e);
    if (!drag) {
      if (tool === 'eraser') { eraserPos = p; paintEraser(); }
      else if (tool === 'line') { const t = hitTest(p, canAttach); if (t !== hoverTarget) { hoverTarget = t; drawUI(); } }
      else if (tool === 'select' && !space) {
        const h = handleAt(p);
        svg.style.cursor = h ? (h === 'a' || h === 'b' ? 'move' : { n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize', nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize' }[h]) : hitTest(p) ? 'move' : '';
      }
      return;
    }
    const d = drag;
    if (d.mode === 'pan') { view.x = d.vx + e.clientX - d.sx; view.y = d.vy + e.clientY - d.sy; applyView(); return; }
    if (d.mode === 'move') {
      const dx = p.x - d.p0.x, dy = p.y - d.p0.y;
      if (!d.moved && Math.hypot(dx, dy) * view.z < 3) return;
      d.moved = true;
      for (const o of d.orig) { const it = byId(o.id); if (it) applyMove(it, o, dx, dy); }
      redraw(selItems());
      return;
    }
    if (d.mode === 'resize') { resizeTo(d, p, e.shiftKey); return; }
    if (d.mode === 'marquee') {
      marq = { x: Math.min(d.p0.x, p.x), y: Math.min(d.p0.y, p.y), w: Math.abs(p.x - d.p0.x), h: Math.abs(p.y - d.p0.y) };
      sel = new Set(d.base);
      for (const it of items) { const b = box(it); if (b.x < marq.x + marq.w && b.x + b.w > marq.x && b.y < marq.y + marq.h && b.y + b.h > marq.y) sel.add(it.id); }
      drawUI();
      return;
    }
    if (d.mode === 'draw') {
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (const ev of evs.length ? evs : [e]) {
        const q = toWorld(ev), last = d.it.pts[d.it.pts.length - 1];
        if (Math.hypot(q.x - last[0], q.y - last[1]) * view.z >= 1.2) d.it.pts.push([q.x, q.y]);
      }
      draw(d.it);
      return;
    }
    if (d.mode === 'erase') {
      const way = (e.getCoalescedEvents ? e.getCoalescedEvents() : []).map(toWorld);
      for (const q of [...way, p]) eraseTo(d, q);
      eraserPos = p;
      paintEraser();
      return;
    }
    if (d.mode === 'shape') {
      let w = p.x - d.p0.x, h = p.y - d.p0.y;
      if (e.shiftKey) { const m = Math.max(Math.abs(w), Math.abs(h)); w = Math.sign(w || 1) * m; h = Math.sign(h || 1) * m; }
      Object.assign(d.it, { x: Math.min(d.p0.x, d.p0.x + w), y: Math.min(d.p0.y, d.p0.y + h), w: Math.abs(w), h: Math.abs(h) });
      draw(d.it);
      return;
    }
    if (d.mode === 'line' || d.mode === 'lineEnd') {
      const k = d.mode === 'line' ? 'b' : d.end, other = k === 'a' ? 'b' : 'a';
      const tgt = hitTest(p, i => canAttach(i) && !(d.it[other].id === i.id));
      hoverTarget = tgt;
      let q = p;
      if (!tgt && e.shiftKey) {
        const o = centerOf(d.it[other]), ang = Math.round(Math.atan2(p.y - o.y, p.x - o.x) / (Math.PI / 4)) * (Math.PI / 4), L = Math.hypot(p.x - o.x, p.y - o.y);
        q = { x: o.x + Math.cos(ang) * L, y: o.y + Math.sin(ang) * L };
      }
      d.it[k] = tgt ? { id: tgt.id } : { x: q.x, y: q.y };
      draw(d.it);
      drawUI();
    }
  });
  function endDrag(e) {
    host.classList.remove('bd-busy');
    const d = drag;
    if (!d) return;
    drag = null;
    marq = null;
    hoverTarget = null;
    if (d.mode === 'pan') { setCursor(); viewChanged(); }
    else if (d.mode === 'move') { if (d.moved) commit(); }
    else if (d.mode === 'resize' || d.mode === 'lineEnd') commit();
    else if (d.mode === 'draw') { d.it.pts = simplify(d.it.pts, 0.5 / view.z); draw(d.it); commit(); }
    else if (d.mode === 'erase') { if (d.removed) commit(); }
    else if (d.mode === 'shape') {
      const it = d.it;
      if (it.w * view.z < 6 && it.h * view.z < 6) { const W = 160 * scOf(it), H = (it.k === 'ellipse' || it.k === 'diamond' ? 120 : 110) * scOf(it); Object.assign(it, { x: d.p0.x - W / 2, y: d.p0.y - H / 2, w: W, h: H }); }
      draw(it);
      setTool('select');
      sel = new Set([it.id]);
      commit();
    } else if (d.mode === 'line') {
      const it = d.it, [A, B] = ends(it);
      if (Math.hypot(B.x - A.x, B.y - A.y) * view.z < 8) { removeItems([it.id]); }
      else { sel = new Set([it.id]); commit(); }
    }
    drawUI();
    renderInsp();
  }
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);
  svg.addEventListener('pointerleave', () => { if (!drag && eraserPos) { eraserPos = null; paintEraser(); } });
  svg.addEventListener('dblclick', e => {
    if (tool !== 'select' || editing) return;
    const p = toWorld(e);
    const hit = hitTest(p);
    if (hit && ['shape', 'sticky', 'text'].includes(hit.t)) startEdit(hit.id);
    else if (!hit) newText(p);
  });
  svg.addEventListener('wheel', e => {
    e.preventDefault();
    const l = local(e);
    if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * 0.0025), l.x, l.y);
    else {
      const k = e.deltaMode === 1 ? 20 : 1;
      const dx = (e.shiftKey ? e.deltaY : e.deltaX) * k, dy = (e.shiftKey ? 0 : e.deltaY) * k;
      // Con lăn chuột đi từng nấc lớn thì lướt; bàn di chuột gửi bước nhỏ liên tục thì theo ngay
      const on = glide && sameView(glide.at);
      if (on || Math.hypot(dx, dy) >= 40) glideTo((on ? glide.x : view.x) - dx, (on ? glide.y : view.y) - dy);
      else { view.x -= dx; view.y -= dy; applyView(); }
      viewChanged();
    }
  }, { passive: false });
  svg.addEventListener('contextmenu', e => e.preventDefault());
  host.addEventListener('dragover', e => { if ([...e.dataTransfer.items].some(i => i.kind === 'file')) e.preventDefault(); });
  host.addEventListener('drop', e => {
    const files = [...e.dataTransfer.files].filter(f => f.type.startsWith('image/'));
    if (!files.length) return;
    e.preventDefault();
    const p = toWorld(e);
    files.forEach((f, i) => addImage(f, { x: p.x + i * 30, y: p.y + i * 30 }));
  });

  // ---------- Bàn phím & dán ----------
  const typing = t => t && t.closest && t.closest('input,textarea,select,[contenteditable="true"],[contenteditable="plaintext-only"]');
  document.addEventListener('keydown', e => {
    if (!hooks.active() || editing || typing(e.target) || !document.querySelector('#modal[hidden]')) return;
    const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (e.key === ' ') { e.preventDefault(); if (!space) { space = true; setCursor(); } return; }
    if (c) {
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
      else if (k === 'a') { e.preventDefault(); sel = new Set(items.map(i => i.id)); setTool('select'); }
      else if (k === 'c') { if (copy()) e.preventDefault(); }
      else if (k === 'x') { if (copy()) { e.preventDefault(); del(); } }
      else if (k === 'd' && !e.shiftKey) { e.preventDefault(); duplicate(); }
      else if (k === '0') { e.preventDefault(); fit(); }
      else if (k === '1') { e.preventDefault(); const m = center(); zoomAt(1 / view.z, m.x, m.y); }
      else if (k === '=' || k === '+') { e.preventDefault(); const m = center(); zoomAt(1.25, m.x, m.y); }
      else if (k === '-') { e.preventDefault(); const m = center(); zoomAt(0.8, m.x, m.y); }
      else if (k === ']') { e.preventDefault(); order('front'); }
      else if (k === '[') { e.preventDefault(); order('back'); }
      return;
    }
    if (e.altKey) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); del(); }
    else if (e.key === 'Escape') { if (sel.size) { sel.clear(); drawUI(); renderInsp(); } else setTool('select'); }
    else if (e.key === 'Enter' && sel.size === 1) { e.preventDefault(); startEdit([...sel][0]); }
    else if (e.key.startsWith('Arrow') && sel.size) {
      e.preventDefault();
      const s = (e.shiftKey ? 10 : 1) / view.z;
      const dx = e.key === 'ArrowLeft' ? -s : e.key === 'ArrowRight' ? s : 0, dy = e.key === 'ArrowUp' ? -s : e.key === 'ArrowDown' ? s : 0;
      const its = selItems();
      for (const it of its) applyMove(it, clone(it), dx, dy);
      redraw(its);
      clearTimeout(nudgeT);
      nudgeT = setTimeout(commit, 400);
    } else if (KEYS[k]) setTool(KEYS[k]);
  });
  let nudgeT;
  document.addEventListener('keyup', e => { if (e.key === ' ' && space) { space = false; setCursor(); } });
  document.addEventListener('paste', e => {
    if (!hooks.active() || editing || typing(e.target)) return;
    const f = [...e.clipboardData.files].find(f => f.type.startsWith('image/'));
    if (f) { e.preventDefault(); addImage(f, viewCenter()); return; }
    if (bdClip) { e.preventDefault(); pasteClip(); return; }
    const txt = e.clipboardData.getData('text/plain');
    if (txt.trim()) {
      e.preventDefault();
      const c = viewCenter(), sc = zsc(), fs = (FS[style.fs] + 2) * sc;
      const it = { id: bid(), t: 'text', x: c.x - 160 * sc, y: c.y, w: 320 * sc, h: fs * 1.3, c: style.c, fs, text: txt.trim() };
      if (sc !== 1) it.sc = sc;
      items.push(it);
      draw(it);
      sel = new Set([it.id]);
      commit();
      renderInsp();
    }
  });

  // ---------- Xuất PNG / SVG ----------
  function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
  // agnote://asset/... → data URL (để file SVG xuất ra tự chứa ảnh, mang đi đâu cũng xem được)
  async function toData(src) {
    if (!/^agnote:/.test(src || '')) return src;
    try { const b = await (await fetch(src)).blob(); return await new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); }); } catch { return src; }
  }
  // Bảng cũ còn ảnh base64 trong file → lưu thành file riêng, lưu lại bảng
  async function externalize() {
    if (!hooks.saveAsset) return;
    const mine = assets;
    let n = 0;
    for (const [k, v] of Object.entries(mine)) {
      if (!/^data:image\//.test(v || '')) continue;
      const u = await hooks.saveAsset(v).catch(() => null);
      if (u && mine === assets) { assets[k] = u; n++; }
    }
    if (n && mine === assets) hooks.onChange();
  }
  function wrap(g, text, maxW) {
    const out = [];
    for (const para of String(text || '').split('\n')) {
      let line = '';
      for (const word of para.split(/(\s+)/)) {
        const t = line + word;
        if (g.measureText(t).width <= maxW || !line.trim()) {
          if (g.measureText(t).width > maxW && !line) { // từ quá dài: cắt theo ký tự
            let part = '';
            for (const ch of word) { if (g.measureText(part + ch).width > maxW && part) { out.push(part); part = ch; } else part += ch; }
            line = part;
          } else line = t;
        } else { out.push(line.trimEnd()); line = word.trimStart(); }
      }
      out.push(line);
    }
    return out;
  }
  function paintText(g, it, x, y, w, h, color, mode) {
    const fs = it.fs || 18, lh = fs * 1.3;
    g.font = `${fs}px "Segoe UI", system-ui, sans-serif`;
    g.fillStyle = color;
    g.textBaseline = 'top';
    const lines = wrap(g, it.text, w);
    let ty = y;
    if (mode === 'center') { ty = y + (h - lines.length * lh) / 2; g.textAlign = 'center'; }
    lines.forEach((l, i) => g.fillText(l, mode === 'center' ? x + w / 2 : x, ty + i * lh + (lh - fs) / 2));
    g.textAlign = 'left';
  }
  async function paint(g, it) {
    if (it.t === 'stroke') {
      g.globalAlpha = it.hl ? 0.38 : 1;
      g.strokeStyle = col(it.c, true); g.lineWidth = it.w; g.lineCap = g.lineJoin = 'round';
      g.stroke(new Path2D(pathD(it.pts)));
      return;
    }
    if (it.t === 'line') {
      const [A, B] = ends(it), c = col(it.c, true);
      g.strokeStyle = g.fillStyle = c; g.lineWidth = it.w; g.lineCap = g.lineJoin = 'round';
      if (it.dash) g.setLineDash([it.w * 3, it.w * 2.5]);
      g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke();
      g.setLineDash([]);
      const head = pts => { g.beginPath(); g.moveTo(...pts[0]); g.lineTo(...pts[1]); g.lineTo(...pts[2]); g.closePath(); g.fill(); g.stroke(); };
      if (it.ah === 'end' || it.ah === 'both') head(headPts(B, A, it.w));
      if (it.ah === 'both') head(headPts(A, B, it.w));
      return;
    }
    const { x, y, w, h } = it;
    if (it.t === 'shape') {
      const c = col(it.c, true), p = new Path2D(), pts = shapePoints(it);
      if (it.k === 'ellipse') p.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      else if (pts) { p.moveTo(...pts[0]); pts.slice(1).forEach(q => p.lineTo(...q)); p.closePath(); }
      else p.roundRect(x, y, w, h, it.k === 'round' ? Math.min(w, h) * 0.2 : 3);
      if (it.fill !== 'none') { g.globalAlpha = it.fill === 'tint' ? 0.16 : 1; g.fillStyle = c; g.fill(p); g.globalAlpha = 1; }
      g.strokeStyle = c; g.lineWidth = it.sw; g.lineJoin = 'round'; g.stroke(p);
      paintText(g, it, x + 8, y + 8, w - 16, h - 16, shapeText(it, true), 'center');
      return;
    }
    if (it.t === 'sticky') {
      g.save(); g.shadowColor = 'rgba(0,0,0,.2)'; g.shadowBlur = 6; g.shadowOffsetY = 2;
      g.fillStyle = it.color; g.beginPath(); g.roundRect(x, y, w, h, 4); g.fill(); g.restore();
      paintText(g, it, x + 16, y + 14, w - 32, h - 28, '#2b2236');
      return;
    }
    if (it.t === 'text') { paintText(g, it, x, y, w, h, col(it.c, true)); return; }
    if (it.t === 'image' && assets[it.src]) { try { g.drawImage(await loadImg(assets[it.src]), x, y, w, h); } catch {} }
  }
  async function exportPNG() {
    if (editing) finishEdit();
    const b = bounds(), pad = 40;
    const W = b.w + pad * 2, H = b.h + pad * 2;
    const scale = Math.min(2, 8000 / Math.max(W, H));
    const c = document.createElement('canvas');
    c.width = Math.ceil(W * scale); c.height = Math.ceil(H * scale);
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
    g.scale(scale, scale);
    g.translate(pad - b.x, pad - b.y);
    for (const it of items) { g.save(); await paint(g, it); g.restore(); }
    return c.toDataURL('image/png');
  }
  async function exportSVG() {
    if (editing) finishEdit();
    const b = bounds(), pad = 40;
    const vb = [b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2].map(f1);
    const real = assets;
    assets = Object.fromEntries(await Promise.all(Object.entries(real).map(async ([k, v]) => [k, await toData(v)])));
    try { return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}"><defs><filter id="bdShadow" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity=".2"/></filter></defs><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#ffffff"/>${items.map(it => svgOf(it, true)).join('')}</svg>`; }
    finally { assets = real; }
  }

  setTool('select');

  return {
    load(content) {
      let d = {};
      try { d = JSON.parse(content || '{}'); } catch {}
      if (editing) { editing = null; }
      items = Array.isArray(d.items) ? d.items : [];
      bCache = null;
      mapThumb = null;
      assets = d.assets || {};
      sel = new Set();
      drag = null;
      peek = null;
      for (const g of nodes.values()) g.remove();
      nodes.clear();
      hist = [JSON.stringify(items)];
      hi = 0;
      setTool('select');
      renderAll();
      if (d.view && isFinite(d.view.z)) { view = { ...d.view }; applyView(); }
      else fit();
      if (Object.values(assets).some(v => /^data:/.test(v || ''))) externalize();
    },
    serialize() {
      if (editing) { const g = nodes.get(editing), it = byId(editing), dv = g && g.querySelector('.bd-tx'); if (it && dv) it.text = dv.innerText.replace(/\n+$/, ''); }
      const used = new Set(items.filter(i => i.t === 'image').map(i => i.src));
      return JSON.stringify({ v: 1, items, assets: Object.fromEntries(Object.entries(assets).filter(([k]) => used.has(k))), view: (v => ({ x: f1(v.x), y: f1(v.y), z: v.z }))(peeking() ? peek.was : view) });
    },
    text() { return items.filter(i => i.text).map(i => i.text).join('\n'); },
    count() { return items.length; },
    exportPNG,
    exportSVG,
    finishEdit,
    // Chia đôi màn hình: có phần nằm ngoài khung thì thu nhỏ cho thấy hết. Chỉ để xem: góc nhìn cũ vẫn được giữ
    // (cả trong file) tới khi người dùng tự kéo hoặc phóng to, và trả lại khi đóng ngăn bên kia
    showAll() {
      if (!items.length) return;
      const b = bounds(), r = svg.getBoundingClientRect(), x = b.x * view.z + view.x, y = b.y * view.z + view.y;
      if (x < 0 || y < 0 || x + b.w * view.z > r.width || y + b.h * view.z > r.height) { const was = { ...view }; fit(true); peek = { was, now: { ...view } }; }
    },
    peeking,
    unpeek() { if (peeking()) { view = peek.was; applyView(); } peek = null; },
    refresh() { renderAll(); }
  };
}
