// Trình soạn thảo: một văn bản liền mạch (kiểu Word), menu "/" (kiểu Notion), bảng, checklist.
// hooks: onChange(), openPage(id), newSubpage() -> Promise<{id,title}>, pickImage() -> Promise<File|null>, ask(opts), pageTitle(id)
function createEditor(root, hooks) {
  root.contentEditable = 'true';
  root.spellcheck = false;
  document.execCommand('defaultParagraphSeparator', false, 'p');

  const LIST = new Set(['UL', 'OL']);
  const BLOCKS = 'p,h1,h2,h3,li,pre,blockquote,td,th';
  const sel = () => getSelection();
  const inside = n => n && root.contains(n);
  const el = n => (n && n.nodeType === 3 ? n.parentElement : n);
  const caretEl = () => { const s = sel(); return s.rangeCount && inside(s.anchorNode) ? el(s.anchorNode) : null; };
  const blockOf = n => { const e = el(n)?.closest(BLOCKS); return e && root.contains(e) ? e : null; };
  const liOf = n => { const e = el(n)?.closest('li'); return e && root.contains(e) ? e : null; };
  const ownText = li => [...li.childNodes].filter(c => !LIST.has(c.nodeName)).map(c => c.textContent).join('');
  const hasMedia = n => n.querySelector && n.querySelector('img,table,hr,.pagelink,.tocblk');
  const topOf = n => { let e = el(n); while (e && e.parentElement !== root) e = e.parentElement; return e && root.contains(e) ? e : null; };

  // ---------- Lịch sử hoàn tác riêng (vì các thao tác danh sách sửa DOM trực tiếp) ----------
  const path = n => { const p = []; while (n && n !== root) { p.unshift([...n.parentNode.childNodes].indexOf(n)); n = n.parentNode; } return p; };
  const nodeAt = p => p.reduce((n, i) => (n && n.childNodes[i]) || n, root);
  const len = n => (n.nodeType === 3 ? n.length : n.childNodes.length);
  function serSel() {
    const s = sel();
    if (!s.rangeCount || !inside(s.anchorNode) || !inside(s.focusNode)) return null;
    return { a: path(s.anchorNode), ao: s.anchorOffset, f: path(s.focusNode), fo: s.focusOffset };
  }
  function setSel(p) {
    if (!p) return;
    try {
      const a = nodeAt(p.a), f = nodeAt(p.f);
      sel().setBaseAndExtent(a, Math.min(p.ao, len(a)), f, Math.min(p.fo, len(f)));
    } catch {}
  }
  const H = { stack: [], i: -1, timer: null };
  function push() {
    H.timer = null;
    const s = { html: root.innerHTML, sel: serSel() };
    if (H.stack[H.i] && H.stack[H.i].html === s.html) { H.stack[H.i].sel = s.sel; return; }
    H.stack = H.stack.slice(0, H.i + 1);
    H.stack.push(s);
    if (H.stack.length > 80) H.stack.shift();
    H.i = H.stack.length - 1;
  }
  function record(now) { clearTimeout(H.timer); if (now) push(); else H.timer = setTimeout(push, 400); }
  function flushRec() { if (H.timer) { clearTimeout(H.timer); push(); } }
  // Chỉ thay những khối khác với bản cũ: trang dài không phải dựng lại từ đầu, ảnh không nháy
  function patch(html) {
    const t = document.createElement('template');
    t.innerHTML = html;
    const was = [...root.childNodes], now = [...t.content.childNodes];
    let a = 0, z = 0;
    while (a < was.length && a < now.length && was[a].isEqualNode(now[a])) a++;
    while (z < was.length - a && z < now.length - a && was[was.length - 1 - z].isEqualNode(now[now.length - 1 - z])) z++;
    const after = z ? was[was.length - z] : null;
    was.slice(a, was.length - z).forEach(n => n.remove());
    const f = document.createDocumentFragment();
    f.append(...now.slice(a, now.length - z));
    root.insertBefore(f, after);
  }
  function restore(s) { patch(s.html); root.focus(); setSel(s.sel); changed(); }
  function undo() { flushRec(); if (H.i > 0) restore(H.stack[--H.i]); }
  function redo() { if (H.i < H.stack.length - 1) restore(H.stack[++H.i]); }

  // Chạy một thao tác sửa DOM: lưu mốc trước, giữ con trỏ, ghi lịch sử sau
  function op(fn) {
    flushRec();
    const s = sel();
    const k = s.rangeCount ? [s.anchorNode, s.anchorOffset, s.focusNode, s.focusOffset] : null;
    const res = fn();
    if (k && inside(k[0]) && inside(k[2])) { try { s.setBaseAndExtent(...k); } catch {} }
    else if (res && res.nodeType === 1 && inside(res)) caretIn(res, 0);
    record(true);
    changed();
    return res;
  }
  function caretIn(node, offset) {
    const r = document.createRange();
    r.setStart(node, Math.min(offset, len(node)));
    r.collapse(true);
    sel().removeAllRanges();
    sel().addRange(r);
  }
  function caretEnd(node) { caretIn(node, len(node)); }

  // ---------- Danh sách kiểu Word ----------
  function selectedLis() {
    const s = sel();
    if (!s.rangeCount) return [];
    const r = s.getRangeAt(0);
    if (r.collapsed) { const li = liOf(r.startContainer); return li ? [li] : []; }
    const own = li => [...li.childNodes].some(c => !LIST.has(c.nodeName) && r.intersectsNode(c));
    const lis = [...root.querySelectorAll('li')].filter(own);
    return lis.filter(li => !lis.some(o => o !== li && o.contains(li)));
  }
  function newList(like) {
    const L = document.createElement(like.tagName);
    if (like.className) L.className = like.className;
    return L;
  }
  function indent(li) {
    const prev = li.previousElementSibling;
    if (!prev || prev.tagName !== 'LI') return false;
    const L = li.parentElement;
    let sub = prev.lastElementChild;
    if (!(sub && sub.tagName === L.tagName && sub.className === L.className)) { sub = newList(L); prev.append(sub); }
    sub.append(li);
    return true;
  }
  function outdent(li) {
    const L = li.parentElement;
    const parentLi = L.parentElement && L.parentElement.tagName === 'LI' ? L.parentElement : null;
    // Các mục phía sau trở thành mục con của mục vừa lùi ra (giống Word)
    const after = [];
    for (let n = li.nextElementSibling; n; n = n.nextElementSibling) after.push(n);
    if (after.length) {
      let sub = li.lastElementChild;
      if (!(sub && LIST.has(sub.tagName))) { sub = newList(L); li.append(sub); }
      after.forEach(a => sub.append(a));
    }
    if (parentLi) {
      parentLi.after(li);
      if (!L.children.length) L.remove();
      return li;
    }
    // Cấp ngoài cùng: thành đoạn văn thường
    const p = document.createElement('p');
    const nested = [];
    [...li.childNodes].forEach(c => (LIST.has(c.nodeName) ? nested.push(c) : p.append(c)));
    if (!p.childNodes.length) p.append(document.createElement('br'));
    let tail = L;
    tail.after(p); tail = p;
    nested.forEach(x => { tail.after(x); tail = x; });
    li.remove();
    if (!L.children.length) L.remove();
    return p;
  }
  function kindOf(L) { return L.tagName === 'OL' ? 'ol' : L.classList.contains('todo') ? 'todo' : 'ul'; }
  function toggleList(kind) {
    flushRec();
    const li = liOf(sel().anchorNode);
    if (li) {
      const L = li.parentElement;
      if (kindOf(L) === kind) {
        op(() => { let last = null; for (const x of selectedLis()) { let n = x; while (n.parentElement.parentElement.tagName === 'LI') n = outdent(n); last = outdent(n); } return last; });
        return;
      }
      op(() => {
        const N = document.createElement(kind === 'ol' ? 'ol' : 'ul');
        if (kind === 'todo') N.className = 'todo';
        while (L.firstChild) N.append(L.firstChild);
        L.replaceWith(N);
      });
      return;
    }
    makeList(kind);
  }
  // Biến các đoạn đang chọn thành danh sách; chỉ gộp với danh sách kề bên nếu cùng loại
  function selectedBlocks() {
    const s = sel();
    if (!s.rangeCount) return [];
    const r = s.getRangeAt(0);
    const b0 = blockOf(r.startContainer);
    if (r.collapsed) return b0 ? [b0] : [];
    const bs = [...root.querySelectorAll('p,h1,h2,h3,pre,blockquote')].filter(b => r.intersectsNode(b) && !b.closest('li,td,th'));
    return bs.length ? bs : b0 ? [b0] : [];
  }
  // ---------- Căn lề (như Word: Ctrl+L / E / R / J) ----------
  const ALIGNABLE = 'p,h1,h2,h3,blockquote,li,td,th';
  const NESTED = /^(UL|OL|TABLE|P|H1|H2|H3|BLOCKQUOTE|PRE)$/;
  function alignTargets() {
    const s = sel();
    if (!s.rangeCount) return [];
    const r = s.getRangeAt(0);
    const el = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement;
    const own = el && inside(el) ? el.closest(ALIGNABLE) : null;
    if (r.collapsed) return own && inside(own) ? [own] : [];
    const bs = [...root.querySelectorAll(ALIGNABLE)].filter(b => {
      // chỉ tính khối có chữ của chính nó được chọn (không tính mục cha khi chỉ chọn mục con)
      if (![...b.childNodes].some(n => !(n.nodeType === 1 && NESTED.test(n.tagName)) && r.intersectsNode(n))) return false;
      // bỏ khối kế tiếp khi vùng chọn chỉ chạm vào đầu khối đó (vd. nhấp 3 lần)
      if (b.contains(r.endContainer) && !b.contains(r.startContainer)) {
        const pre = document.createRange(); pre.setStart(b, 0); pre.setEnd(r.endContainer, r.endOffset);
        if (pre.toString() === '' && !pre.cloneContents().querySelector('img')) return false;
      }
      return true;
    });
    return bs.length ? bs : own ? [own] : [];
  }
  const alignOf = b => { const a = getComputedStyle(b).textAlign; return a === 'start' ? 'left' : a === 'end' ? 'right' : a; };
  function align(kind) {
    const bs = alignTargets();
    if (!bs.length) return;
    // bấm lại đúng kiểu đang có thì về căn trái, giống Word
    if (kind !== 'left' && bs.every(b => alignOf(b) === kind)) kind = 'left';
    op(() => bs.forEach(b => {
      b.style.textAlign = kind === 'left' ? '' : kind;
      if (!b.getAttribute('style')) b.removeAttribute('style');
    }));
  }

  function makeList(kind) {
    const blocks = selectedBlocks();
    if (!blocks.length) return;
    const mk = () => { const L = document.createElement(kind === 'ol' ? 'ol' : 'ul'); if (kind === 'todo') L.className = 'todo'; return L; };
    op(() => {
      let L = null, first = null;
      const made = [];
      for (const b of blocks) {
        const li = document.createElement('li');
        while (b.firstChild) li.append(b.firstChild);
        if (!li.childNodes.length) li.append(document.createElement('br'));
        first = first || li;
        if (b.tagName === 'TD' || b.tagName === 'TH') { const nl = mk(); nl.append(li); b.append(nl); continue; }
        if (!(L && b.previousElementSibling === L)) { L = mk(); b.before(L); made.push(L); }
        L.append(li);
        b.remove();
      }
      for (let X of made) {
        const prev = X.previousElementSibling;
        if (prev && prev.tagName === X.tagName && prev.className === X.className) { while (X.firstChild) prev.append(X.firstChild); X.remove(); X = prev; }
        const next = X.nextElementSibling;
        if (next && next.tagName === X.tagName && next.className === X.className) { while (next.firstChild) X.append(next.firstChild); next.remove(); }
      }
      return first;
    });
  }

  // ---------- Kiểu đoạn ----------
  function currentBlockTag() {
    const b = blockOf(sel().anchorNode);
    if (!b) return 'p';
    const t = b.tagName.toLowerCase();
    return t === 'li' || t === 'td' || t === 'th' ? 'p' : t;
  }
  function setBlock(tag) {
    flushRec();
    if (tag !== 'p' && currentBlockTag() === tag) tag = 'p';
    const li = liOf(sel().anchorNode);
    if (li) {
      // Đang ở trong danh sách: đưa mục này ra thành đoạn thường trước
      op(() => { let n = li; while (n.parentElement.parentElement.tagName === 'LI') n = outdent(n); return outdent(n); });
      if (tag === 'p') return;
    }
    document.execCommand('formatBlock', false, tag);
    record(true);
    changed();
  }

  // ---------- Bảng ----------
  const cellOf = n => { const c = el(n)?.closest('td,th'); return c && root.contains(c) ? c : null; };
  // Chèn khối (bảng, đường kẻ) khi đang ở dòng danh sách trống: đưa dòng đó ra ngoài danh sách trước
  function leaveEmptyLi() {
    const li = liOf(sel().anchorNode);
    if (!li || ownText(li).trim() || hasMedia(li)) return;
    const p = op(() => { let n = li; while (n.parentElement.parentElement.tagName === 'LI') n = outdent(n); return outdent(n); });
    if (p) caretIn(p, 0);
  }
  function insertTable(rows = 3, cols = 3) {
    leaveEmptyLi();
    const row = '<tr>' + '<td><br></td>'.repeat(cols) + '</tr>';
    document.execCommand('insertHTML', false, `<table><tbody>${row.repeat(rows)}</tbody></table><p><br></p>`);
    const t = [...root.querySelectorAll('table')].find(t => t.contains(sel().anchorNode)) ||
      blockOf(sel().anchorNode)?.previousElementSibling;
    if (t && t.tagName === 'TABLE') caretIn(t.querySelector('td'), 0);
    record(true);
    changed();
  }
  function tableAct(act) {
    const c = cellOf(sel().anchorNode);
    if (!c) return;
    const tr = c.parentElement, table = c.closest('table');
    const idx = [...tr.children].indexOf(c);
    op(() => {
      if (act === 'rowAdd') {
        const n = document.createElement('tr');
        n.innerHTML = '<td><br></td>'.repeat(tr.children.length);
        tr.after(n);
        return n.children[idx];
      }
      if (act === 'colAdd') {
        table.querySelectorAll('tr').forEach(r => { const d = document.createElement(r.children[idx]?.tagName || 'td'); d.innerHTML = '<br>'; (r.children[idx] || r.lastElementChild).after(d); });
        return null;
      }
      if (act === 'rowDel') {
        const next = tr.nextElementSibling || tr.previousElementSibling;
        tr.remove();
        if (!next) { const p = document.createElement('p'); p.innerHTML = '<br>'; table.replaceWith(p); return p; }
        return next.children[Math.min(idx, next.children.length - 1)];
      }
      if (act === 'colDel') {
        const rows = [...table.querySelectorAll('tr')];
        if (rows[0].children.length <= 1) { const p = document.createElement('p'); p.innerHTML = '<br>'; table.replaceWith(p); return p; }
        rows.forEach(r => r.children[idx]?.remove());
        return tr.children[Math.max(0, idx - 1)];
      }
      if (act === 'head') {
        const first = table.querySelector('tr');
        const toTh = first.firstElementChild.tagName === 'TD';
        [...first.children].forEach(x => { const n = document.createElement(toTh ? 'th' : 'td'); while (x.firstChild) n.append(x.firstChild); x.replaceWith(n); });
        return null;
      }
      if (act === 'del') {
        const p = document.createElement('p'); p.innerHTML = '<br>';
        table.replaceWith(p);
        return p;
      }
    });
  }
  function moveCell(c, back) {
    const cells = [...c.closest('table').querySelectorAll('td,th')];
    let i = cells.indexOf(c) + (back ? -1 : 1);
    if (i >= cells.length) { tableAct('rowAdd'); const cs = [...c.closest('table').querySelectorAll('td,th')]; i = cs.length - c.parentElement.children.length; caretIn(cs[i], 0); return; }
    if (i < 0) return;
    const r = document.createRange();
    r.selectNodeContents(cells[i]);
    sel().removeAllRanges();
    sel().addRange(r);
  }

  // ---------- Ảnh, liên kết, trang con ----------
  async function fileToDataUrl(file, max = 1600) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return /png|gif|webp/.test(file.type) ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.88);
    } finally { URL.revokeObjectURL(url); }
  }
  let lastRange = null;
  function restoreRange() {
    root.focus();
    if (lastRange) { sel().removeAllRanges(); sel().addRange(lastRange); }
  }
  async function insertImageFile(file) {
    if (!file) return;
    const data = await fileToDataUrl(file);
    const src = hooks.saveAsset ? await hooks.saveAsset(data) : data;   // lưu thành file riêng, trang chỉ giữ đường dẫn
    restoreRange();
    flushRec();
    document.execCommand('insertImage', false, src);
    record(true);
    changed();
  }
  async function pickImage() { restoreRange(); const keep = lastRange; const f = await hooks.pickImage(); lastRange = keep; insertImageFile(f); }
  async function insertLink() {
    const s = sel();
    if (s.rangeCount && inside(s.anchorNode)) lastRange = s.getRangeAt(0).cloneRange();
    const keep = lastRange;
    const existing = el(s.anchorNode)?.closest('a:not(.pagelink)');
    const r = await hooks.ask({ msg: _t('Chèn liên kết'), html: `<label>${_t('Địa chỉ')}<input name="url" placeholder="https://…" value="${existing ? esc(existing.getAttribute('href')) : ''}"></label>` });
    lastRange = keep;
    if (!r) return;
    let url = (r.f.url || '').trim();
    restoreRange();
    flushRec();
    if (!url) { if (existing) document.execCommand('unlink'); }
    else {
      if (!/^(https?:|mailto:)/i.test(url)) url = 'https://' + url;
      if (sel().isCollapsed && !existing) document.execCommand('insertHTML', false, `<a href="${esc(url)}">${esc(url)}</a>`);
      else document.execCommand('createLink', false, url);
    }
    record(true);
    changed();
  }
  // ---------- Bấm vào liên kết: thanh nhỏ Mở / Sửa / Gỡ (Ctrl+bấm vẫn mở thẳng) ----------
  const lbar = document.createElement('div');
  lbar.className = 'floatbar linkbar';
  lbar.hidden = true;
  document.body.append(lbar);
  let lbA = null;
  function showLinkBar(a) {
    lbA = a;
    const href = a.getAttribute('href') || '';
    lbar.innerHTML = `<span class="lb-url" title="${esc(href)}">${esc(href.replace(/^(https?:\/\/|mailto:)/i, '').replace(/\/$/, ''))}</span><span class="sep"></span>` +
      `<button data-l="open" title="Ctrl+Click">${icon('open')}${_t('Mở')}</button><button data-l="edit">${_t('Sửa')}</button><button data-l="unlink">${_t('Gỡ liên kết')}</button>`;
    lbar.hidden = false;
    const r = a.getBoundingClientRect(), w = lbar.offsetWidth, h = lbar.offsetHeight;
    let top = r.bottom + 6;
    if (top + h > innerHeight - 8) top = r.top - h - 6;
    lbar.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
    lbar.style.top = top + 'px';
  }
  // Không dùng window.open: app.js có hàm open() (mở trang) đè lên nó. Địa chỉ thiếu https:// thì thêm vào
  function openLink(a) {
    const u = (a.getAttribute('href') || '').trim();
    if (u) hooks.openLink(/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(u) ? u : 'https://' + u.replace(/^\/+/, ''));
  }
  function hideLinkBar() { if (!lbar.hidden) { lbA = null; lbar.hidden = true; } }
  lbar.addEventListener('mousedown', e => e.preventDefault());
  lbar.addEventListener('click', e => {
    const b = e.target.closest('[data-l]'), a = lbA;
    if (!b || !a || !a.isConnected) return hideLinkBar();
    hideLinkBar();
    if (b.dataset.l === 'open') { openLink(a); return; }
    const r = document.createRange();
    r.selectNodeContents(a);
    root.focus();
    sel().removeAllRanges(); sel().addRange(r);
    if (b.dataset.l === 'edit') { lastRange = r.cloneRange(); insertLink(); return; }
    flushRec();
    document.execCommand('unlink');
    record(true);
    changed();
  });
  document.addEventListener('scroll', hideLinkBar, true);
  document.addEventListener('selectionchange', () => { if (lbA && !(sel().anchorNode && lbA.contains(sel().anchorNode))) hideLinkBar(); });
  async function insertSubpage(type = 'text') {
    const keep = sel().rangeCount ? sel().getRangeAt(0).cloneRange() : lastRange;
    const pg = await hooks.newSubpage(type);
    if (!pg) return;
    root.focus();
    if (keep) { sel().removeAllRanges(); sel().addRange(keep); }
    flushRec();
    document.execCommand('insertHTML', false, `<p><a class="pagelink" data-page="${esc(pg.id)}" contenteditable="false" href="#">${esc(pg.title || _t('Không tiêu đề'))}</a></p><p><br></p>`);
    record(true);
    changed();
    hooks.openPage(pg.id, { focusTitle: true });
  }
  // ---------- Khối mục lục (giống Notion): liệt kê H1–H3 của trang, tự cập nhật ----------
  const headsOf = () => [...root.querySelectorAll('h1,h2,h3')].filter(h => h.textContent.trim());
  function refreshToc() {
    const boxes = root.querySelectorAll('.tocblk');
    if (!boxes.length) return;
    const hs = headsOf(), min = Math.min(...hs.map(h => +h.tagName[1]));
    const inner = `<button class="tocx" tabindex="-1" title="${esc(_t('Xóa mục lục'))}">×</button>` + (hs.length
      ? hs.map((h, i) => `<a class="l${+h.tagName[1] - min + 1}" data-h="${i}">${esc(h.textContent.trim())}</a>`).join('')
      : `<span class="tocempty">${esc(_t('Chưa có tiêu đề nào. Gõ / → Tiêu đề để thêm, mục lục sẽ tự cập nhật.'))}</span>`);
    boxes.forEach(b => { b.contentEditable = 'false'; if (b.innerHTML !== inner) b.innerHTML = inner; });
  }
  function insertToc() {
    leaveEmptyLi();
    const s = sel();
    const top = s.rangeCount && inside(s.anchorNode) ? topOf(s.anchorNode) : null;
    const box = document.createElement('div');
    box.className = 'tocblk';
    op(() => {
      if (top && top.tagName === 'P' && !top.textContent.trim() && !hasMedia(top)) { top.before(box); return top; }
      const p = document.createElement('p'); p.innerHTML = '<br>';
      if (top) top.after(box, p); else root.append(box, p);
      return p;
    });
    if (box.nextElementSibling) caretIn(box.nextElementSibling, 0);
    refreshToc();
  }

  function insertHr() {
    leaveEmptyLi();
    flushRec();
    document.execCommand('insertHTML', false, '<hr><p><br></p>');
    record(true);
    changed();
  }

  // ---------- Màu chữ / tô nền ----------
  const SENT = 'rgb(1, 2, 3)';
  function color(kind, value) {
    restoreRange();
    if (sel().isCollapsed) return;
    flushRec();
    document.execCommand('styleWithCSS', false, true);
    document.execCommand(kind === 'fg' ? 'foreColor' : 'hiliteColor', false, value || '#010203');
    document.execCommand('styleWithCSS', false, false);
    if (!value) {
      const prop = kind === 'fg' ? 'color' : 'background-color';
      root.querySelectorAll('[style]').forEach(n => {
        if (n.style.getPropertyValue(prop) !== SENT) return;
        n.style.removeProperty(prop);
        if (!n.getAttribute('style')) n.removeAttribute('style');
        if (n.tagName === 'SPAN' && !n.attributes.length) n.replaceWith(...n.childNodes);
      });
    }
    record(true);
    changed();
  }

  // ---------- Dán: làm sạch HTML từ web / Word ----------
  const KEEP = new Set(['P', 'H1', 'H2', 'H3', 'UL', 'OL', 'LI', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'A', 'BR', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH', 'IMG', 'PRE', 'CODE', 'BLOCKQUOTE', 'HR']);
  const MAP = { H4: 'H3', H5: 'H3', H6: 'H3', DEL: 'S' };
  const BLOCKY = /^(P|DIV|H[1-6]|UL|OL|LI|TABLE|PRE|BLOCKQUOTE|SECTION|ARTICLE|HEADER|FOOTER|MAIN)$/;
  function sanitize(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script,style,meta,link,title,iframe,object,embed,svg,noscript,template,button,input,select,textarea').forEach(n => n.remove());
    const out = document.createElement('div');
    (function walk(src, dst) {
      for (const c of src.childNodes) {
        if (c.nodeType === 3) {
          // Khoảng trắng trong mã HTML không có nghĩa (trừ khối code); bỏ hẳn nếu nằm giữa các khối
          if (dst.tagName === 'PRE' || dst.closest?.('pre')) { dst.append(c.data); continue; }
          if (!c.data.trim() && (/^(UL|OL|TABLE|TBODY|THEAD|TR|DIV)$/.test(dst.tagName) || /\n/.test(c.data))) continue;
          dst.append(c.data.replace(/[\s ]+/g, ' '));
          continue;
        }
        if (c.nodeType !== 1) continue;
        let tag = MAP[c.tagName] || c.tagName;
        if (tag === 'DIV' || tag === 'SECTION' || tag === 'ARTICLE') tag = [...c.children].some(x => BLOCKY.test(x.tagName)) ? null : 'P';
        if (tag === 'B' && /font-weight:\s*normal/i.test(c.getAttribute('style') || '')) tag = null;
        if (!tag || !KEEP.has(tag)) { walk(c, dst); continue; }
        const n = document.createElement(tag);
        if (tag === 'A') { const h = c.getAttribute('href') || ''; if (/^(https?:|mailto:)/i.test(h)) n.setAttribute('href', h); else { walk(c, dst); continue; } }
        if (tag === 'IMG') { const s = c.getAttribute('src') || ''; if (!s.startsWith('data:image/') && !s.startsWith('agnote://asset/')) continue; n.setAttribute('src', s); }
        if ((tag === 'TD' || tag === 'TH')) ['colspan', 'rowspan'].forEach(a => c.hasAttribute(a) && n.setAttribute(a, c.getAttribute(a)));
        if (/^(P|H1|H2|H3|LI|TD|TH)$/.test(tag)) {
          const a = ((c.style && c.style.textAlign) || c.getAttribute('align') || '').toLowerCase();
          if (/^(center|right|justify)$/.test(a)) n.style.textAlign = a;
        }
        if (tag === 'UL' && c.classList.contains('todo')) n.className = 'todo';
        if (tag === 'LI' && c.classList.contains('done')) n.className = 'done';
        walk(c, n);
        dst.append(n);
      }
    })(doc.body, out);
    return out.innerHTML;
  }

  // ---------- Menu "/" ----------
  const CMDS = [
    { t: _t('Văn bản'), d: _t('Đoạn văn thường'), kw: 'text paragraph van ban doan', i: 'text', run: () => setBlock('p') },
    { t: _t('Tiêu đề 1'), d: _t('Tiêu đề lớn'), kw: 'h1 heading tieu de', i: 'h1', run: () => setBlock('h1') },
    { t: _t('Tiêu đề 2'), d: _t('Tiêu đề vừa'), kw: 'h2 heading tieu de', i: 'h2', run: () => setBlock('h2') },
    { t: _t('Tiêu đề 3'), d: _t('Tiêu đề nhỏ'), kw: 'h3 heading tieu de', i: 'h3', run: () => setBlock('h3') },
    { t: _t('Danh sách gạch đầu dòng'), d: _t('Gõ tắt: - và dấu cách'), kw: 'bullet list ul danh sach gach dau dong', i: 'list', run: () => toggleList('ul') },
    { t: _t('Danh sách số'), d: _t('Gõ tắt: 1. và dấu cách'), kw: 'number ordered ol danh sach so', i: 'olist', run: () => toggleList('ol') },
    { t: _t('Checklist'), d: _t('Gõ tắt: [] và dấu cách'), kw: 'todo check task viec can lam', i: 'check', run: () => toggleList('todo') },
    { t: _t('Bảng'), d: _t('Bảng 3 × 3'), kw: 'table bang grid', i: 'table', run: () => insertTable(3, 3) },
    { t: _t('Ảnh'), d: _t('Chọn ảnh từ máy'), kw: 'image picture anh hinh', i: 'image', run: () => { lastRange = sel().getRangeAt(0).cloneRange(); pickImage(); } },
    { t: _t('Trang con'), d: _t('Tạo trang ghi chú nằm trong trang này'), kw: 'page subpage trang con', i: 'page', run: () => insertSubpage('text') },
    { t: _t('Trang vẽ con'), d: _t('Tạo bảng vẽ nằm trong trang này'), kw: 'board draw whiteboard ve bang trang ve', i: 'board', run: () => insertSubpage('board') },
    { t: _t('Khối code'), d: _t('Gõ tắt: ``` rồi Enter'), kw: 'code pre ma lap trinh', i: 'code', run: () => setBlock('pre') },
    { t: _t('Trích dẫn'), d: _t('Gõ tắt: > và dấu cách'), kw: 'quote blockquote trich dan', i: 'quote', run: () => setBlock('blockquote') },
    { t: _t('Đường kẻ ngang'), d: _t('Ngăn cách các phần'), kw: 'divider hr line duong ke', i: 'hr', run: insertHr },
    { t: _t('Mục lục'), d: _t('Danh sách các tiêu đề trong trang'), kw: 'toc table of contents outline muc luc', i: 'toc', run: insertToc }
  ];
  const menu = document.createElement('div');
  menu.className = 'slash';
  menu.hidden = true;
  document.body.append(menu);
  let slash = null;
  function openSlash(node, off) {
    slash = { node, off, idx: 0, items: CMDS };
    renderSlash();
  }
  function closeSlash() { slash = null; Motion.leave(menu, { y: menu.dataset.dir === 'up' ? 6 : -6, scale: 0.97, duration: 110 }); menu.hidden = true; }
  function slashQuery() {
    const s = sel();
    if (!slash || !s.isCollapsed || s.anchorNode !== slash.node || s.anchorOffset <= slash.off || slash.node.data[slash.off] !== '/') return null;
    return slash.node.data.slice(slash.off + 1, s.anchorOffset);
  }
  function updateSlash() {
    if (!slash) return;
    const q = slashQuery();
    if (q === null || q.length > 24) return closeSlash();
    const nq = norm(q).trim();
    // Ưu tiên: tên bắt đầu bằng chữ gõ > một từ trong tên bắt đầu bằng chữ gõ > từ khóa chứa chữ gõ
    const rank = c => { const t = norm(c.t); return t.startsWith(nq) ? 0 : t.split(/\s+/).some(w => w.startsWith(nq)) ? 1 : norm(c.kw).split(/\s+/).some(w => w.startsWith(nq)) ? 2 : norm(c.t + ' ' + c.kw).includes(nq) ? 3 : 9; };
    const items = CMDS.map(c => [rank(c), c]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    if (!items.length && /\s/.test(q)) return closeSlash();
    slash.items = items;
    slash.idx = Math.min(slash.idx, Math.max(0, items.length - 1));
    renderSlash();
  }
  function renderSlash() {
    menu.innerHTML = slash.items.length
      ? slash.items.map((c, i) => `<button class="${i === slash.idx ? 'on' : ''}" data-k="${i}" tabindex="-1"><span class="ic">${icon(c.i)}</span><span><b>${c.t}</b><small>${c.d}</small></span></button>`).join('')
      : `<p class="none">${_t('Không tìm thấy lệnh')}</p>`;
    const opening = menu.hidden;
    menu.hidden = false;
    const r = sel().getRangeAt(0).getBoundingClientRect();
    const h = menu.offsetHeight, w = menu.offsetWidth;
    let top = r.bottom + 6;
    if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 6);
    menu.style.top = top + 'px';
    menu.style.left = Math.min(r.left, innerWidth - w - 8) + 'px';
    if (opening) {   // mọc ra từ chỗ con trỏ
      const up = top < r.top;
      menu.dataset.dir = up ? 'up' : 'down';
      Motion.enter(menu, { y: up ? 6 : -6, scale: 0.97, origin: `left ${up ? 'bottom' : 'top'}` });
    }
    menu.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
  }
  function runSlash(i) {
    const c = slash && slash.items[i];
    if (!c) return closeSlash();
    const s = sel();
    const r = document.createRange();
    r.setStart(slash.node, slash.off);
    r.setEnd(slash.node, s.anchorOffset);
    closeSlash();
    flushRec();
    r.deleteContents();
    const b = blockOf(r.startContainer);
    if (b && !b.textContent && !hasMedia(b)) { b.innerHTML = '<br>'; caretIn(b, 0); }
    else { sel().removeAllRanges(); sel().addRange(r); }
    c.run();
  }
  menu.addEventListener('mousedown', e => e.preventDefault());
  menu.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) runSlash(+b.dataset.k); });

  // ---------- Gõ tắt kiểu Markdown ----------
  const MD = { '#': ['b', 'h1'], '##': ['b', 'h2'], '###': ['b', 'h3'], '>': ['b', 'blockquote'], '-': ['l', 'ul'], '*': ['l', 'ul'], '1.': ['l', 'ol'], '[]': ['l', 'todo'] };
  function markdown() {
    const s = sel();
    if (!s.isCollapsed || s.anchorNode.nodeType !== 3) return false;
    const b = blockOf(s.anchorNode);
    if (!b || /^(PRE|TD|TH)$/.test(b.tagName)) return false;
    const r = document.createRange();
    r.setStart(b, 0);
    r.setEnd(s.anchorNode, s.anchorOffset);
    const m = MD[r.toString()];
    if (!m || (b.tagName === 'LI' && m[0] === 'l' && kindOf(b.parentElement) === m[1])) return false;
    if (b.tagName === 'LI' && r.toString() !== ownText(b).slice(0, r.toString().length)) return false;
    flushRec();
    r.deleteContents();
    if (!b.textContent && !hasMedia(b)) { b.innerHTML = '<br>'; caretIn(b, 0); }
    if (m[0] === 'b') setBlock(m[1]); else toggleList(m[1]);
    return true;
  }

  // ---------- Bàn phím ----------
  const atStart = (container) => {
    const s = sel();
    if (!s.isCollapsed) return false;
    const r = document.createRange();
    r.setStart(container, 0);
    r.setEnd(s.anchorNode, s.anchorOffset);
    return r.toString() === '' && !r.cloneContents().querySelector('img');
  };
  root.addEventListener('keydown', e => {
    const c = e.ctrlKey || e.metaKey;
    const k = e.key;
    if (slash) {
      if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); const n = slash.items.length; if (n) { slash.idx = (slash.idx + (k === 'ArrowDown' ? 1 : n - 1)) % n; renderSlash(); } return; }
      if (k === 'Enter' || k === 'Tab') { e.preventDefault(); runSlash(slash.idx); return; }
      if (k === 'Escape') { e.preventDefault(); closeSlash(); return; }
    }
    if (c && !e.altKey) {
      const kk = k.toLowerCase();
      if (kk === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
      if (kk === 'y' || (kk === 'z' && e.shiftKey)) { e.preventDefault(); redo(); return; }
      if (kk === 'k') { e.preventDefault(); insertLink(); return; }
      const AL = { l: 'left', e: 'center', r: 'right', j: 'justify' };
      if (!e.shiftKey && AL[kk]) { e.preventDefault(); align(AL[kk]); return; }
      if (e.shiftKey && (kk === '7' || kk === '&')) { e.preventDefault(); toggleList('ol'); return; }
      if (e.shiftKey && (kk === '8' || kk === '*')) { e.preventDefault(); toggleList('ul'); return; }
      if (e.shiftKey && (kk === '9' || kk === '(')) { e.preventDefault(); toggleList('todo'); return; }
    }
    if (c && e.altKey && ['0', '1', '2', '3'].includes(k)) { e.preventDefault(); setBlock(k === '0' ? 'p' : 'h' + k); return; }
    const s = sel();
    if (k === 'Tab') {
      e.preventDefault();
      const cell = cellOf(s.anchorNode);
      const lis = selectedLis();
      if (lis.length && !(cell && !cell.contains(lis[0]))) { op(() => { lis.forEach(li => (e.shiftKey ? outdent(li) : indent(li))); }); return; }
      if (cell) { moveCell(cell, e.shiftKey); return; }
      if (!e.shiftKey) document.execCommand('insertText', false, '\t');
      return;
    }
    if (k === ' ' && !c && markdown()) { e.preventDefault(); return; }
    if (k === 'Enter' && !e.shiftKey && !c) {
      const b = blockOf(s.anchorNode);
      if (b && b.tagName === 'PRE') {
        // Enter trong khối code: xuống dòng; Enter trên dòng trống cuối khối: thoát ra đoạn thường
        e.preventDefault();
        const r = document.createRange();
        r.setStart(b, 0);
        r.setEnd(s.anchorNode, s.anchorOffset);
        const f = document.createElement('div');
        f.append(r.cloneContents());
        f.querySelectorAll('br').forEach(x => x.replaceWith('\n'));
        if (atEnd(b) && f.textContent.endsWith('\n')) {
          const p = op(() => {
            for (let last = b.lastChild; last && (last.nodeName === 'BR' || (last.nodeType === 3 && !last.data.replace(/\n+$/, ''))); last = b.lastChild) last.remove();
            if (b.lastChild && b.lastChild.nodeType === 3) b.lastChild.data = b.lastChild.data.replace(/\n+$/, '');
            if (!b.childNodes.length) b.append(document.createElement('br'));
            const p = document.createElement('p');
            p.innerHTML = '<br>';
            b.after(p);
            return p;
          });
          caretIn(p, 0);
          return;
        }
        document.execCommand('insertLineBreak');
        return;
      }
      if (b && b.textContent === '```' && b.tagName === 'P') {
        e.preventDefault();
        flushRec();
        b.innerHTML = '<br>';
        caretIn(b, 0);
        setBlock('pre');
        return;
      }
      const li = liOf(s.anchorNode);
      if (li && s.isCollapsed && ownText(li).trim() === '' && !hasMedia(li)) {
        e.preventDefault();
        const r = op(() => outdent(li));
        if (r) caretIn(r.tagName === 'LI' ? r : r, 0);
        return;
      }
    }
    if (k === 'Backspace' && !c && s.isCollapsed) {
      const li = liOf(s.anchorNode);
      if (li && atStart(li)) {
        e.preventDefault();
        const r = op(() => outdent(li));
        if (r) caretIn(r, 0);
        return;
      }
      const b = blockOf(s.anchorNode);
      if (b && /^(H1|H2|H3|BLOCKQUOTE|PRE)$/.test(b.tagName) && atStart(b)) { e.preventDefault(); setBlock('p'); return; }
      // Backspace ở đầu dòng ngay sau khối mục lục: xóa khối đó
      const t = topOf(s.anchorNode), prev = t && t.previousElementSibling;
      if (prev && prev.classList.contains('tocblk') && atStart(t)) { e.preventDefault(); op(() => prev.remove()); return; }
    }
    if (k === 'Delete' && !c && s.isCollapsed) {
      const t = topOf(s.anchorNode), next = t && t.nextElementSibling;
      if (next && next.classList.contains('tocblk') && atEnd(t)) { e.preventDefault(); op(() => next.remove()); return; }
    }
  });
  function atEnd(container) {
    const s = sel();
    const r = document.createRange();
    r.setStart(s.anchorNode, s.anchorOffset);
    r.setEnd(container, len(container));
    return r.toString() === '';
  }

  root.addEventListener('beforeinput', e => {
    if (e.inputType === 'historyUndo') { e.preventDefault(); undo(); }
    if (e.inputType === 'historyRedo') { e.preventDefault(); redo(); }
  });
  root.addEventListener('input', e => {
    if (e.inputType === 'insertText' && e.data === '/') {
      const s = sel(), n = s.anchorNode, o = s.anchorOffset;
      if (n.nodeType === 3 && n.data[o - 1] === '/' && (o === 1 || /\s/.test(n.data[o - 2])) && blockOf(n)?.tagName !== 'PRE') openSlash(n, o - 1);
    } else updateSlash();
    if (e.inputType === 'insertParagraph') {
      const li = liOf(sel().anchorNode);
      if (li && li.classList.contains('done') && !ownText(li).trim()) li.classList.remove('done');
    }
    record();
    changed();
  });

  root.addEventListener('paste', async e => {
    const cd = e.clipboardData;
    const img = [...cd.files].find(f => f.type.startsWith('image/'));
    if (img) { e.preventDefault(); lastRange = sel().getRangeAt(0).cloneRange(); insertImageFile(img); return; }
    const inPre = blockOf(sel().anchorNode)?.tagName === 'PRE';
    const html = cd.getData('text/html');
    if (inPre || !html) {
      e.preventDefault();
      flushRec();
      document.execCommand('insertText', false, cd.getData('text/plain'));
      return;
    }
    e.preventDefault();
    flushRec();
    document.execCommand('insertHTML', false, sanitize(html));
  });
  let dragIn = false;
  root.addEventListener('dragstart', () => { dragIn = true; });
  document.addEventListener('dragend', () => { dragIn = false; });
  root.addEventListener('dragover', e => { if ([...e.dataTransfer.items].some(i => i.kind === 'file')) e.preventDefault(); });
  root.addEventListener('drop', e => {
    const f = [...e.dataTransfer.files].find(f => f.type.startsWith('image/'));
    const html = f || dragIn ? '' : e.dataTransfer.getData('text/html');   // dragIn: kéo chữ trong chính ghi chú → để trình duyệt tự chuyển chỗ
    dragIn = false;   // chữ được chuyển chỗ thì phần tử gốc mất, dragend có thể không báo
    if (!f && !html) return;
    e.preventDefault();
    const r = document.caretRangeFromPoint(e.clientX, e.clientY);
    if (r && inside(r.startContainer)) lastRange = r;
    if (html) {   // kéo từ trang web / app khác: làm sạch như khi dán
      restoreRange();
      flushRec();
      document.execCommand('insertHTML', false, sanitize(html));
      return;
    }
    insertImageFile(f);
  });

  root.addEventListener('click', e => {
    const tx = e.target.closest('.tocblk .tocx');
    if (tx) { e.preventDefault(); const box = tx.closest('.tocblk'); op(() => box.remove()); return; }
    const tl = e.target.closest('.tocblk a[data-h]');
    if (tl) { e.preventDefault(); const h = headsOf()[+tl.dataset.h]; if (h) (hooks.jumpTo ? hooks.jumpTo(h) : h.scrollIntoView({ behavior: 'smooth' })); return; }
    const pl = e.target.closest('.pagelink');
    if (pl) { e.preventDefault(); if (!pl.classList.contains('dead')) hooks.openPage(pl.dataset.page, { side: e.altKey }); return; }
    const a = e.target.closest('a[href]:not(.pagelink)');
    if (a && (e.ctrlKey || e.metaKey)) { e.preventDefault(); hideLinkBar(); openLink(a); return; }
    if (a) showLinkBar(a); else hideLinkBar();
    const li = e.target.closest('ul.todo > li');
    if (li && e.target === li && e.clientX < li.getBoundingClientRect().left + 28) {
      op(() => li.classList.toggle('done'));
    }
    const img = e.target.closest('img');
    root.querySelectorAll('img.sel').forEach(i => i !== img && i.classList.remove('sel'));
    if (img) { img.classList.add('sel'); hooks.onImage?.(img); } else hooks.onImage?.(null);
  });

  // ---------- Gợi ý trên dòng trống + trạng thái thanh công cụ ----------
  const ph = document.createElement('div');
  ph.className = 'ph';
  root.parentElement.append(ph);
  // Dừng ngay ở chữ đầu tiên, không gom chữ của cả trang
  function hasText() {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) if (w.currentNode.data.trim()) return true;
    return false;
  }
  function updatePh() {
    const s = sel();
    const blank = !hasText() && !hasMedia(root);
    let b = s.rangeCount && inside(s.anchorNode) ? blockOf(s.anchorNode) : null;
    if (blank && !b) b = root.firstElementChild;
    const show = b && /^(P|H1|H2|H3)$/.test(b.tagName) && !b.textContent && !hasMedia(b) && (document.activeElement === root || blank);
    if (!show) { ph.hidden = true; return; }
    const pr = root.parentElement.getBoundingClientRect(), br = b.getBoundingClientRect();
    const cs = getComputedStyle(b);
    ph.textContent = blank && b === root.firstElementChild ? _t('Bắt đầu viết, hoặc gõ / để chèn tiêu đề, bảng, checklist…') : b.tagName === 'P' ? _t('Gõ / để chèn…') : _t('Tiêu đề');
    ph.style.cssText = `top:${br.top - pr.top + parseFloat(cs.paddingTop)}px;left:${br.left - pr.left + parseFloat(cs.paddingLeft)}px;font:${cs.font};`;
    ph.hidden = false;
  }
  document.addEventListener('selectionchange', () => {
    const s = sel();
    if (s.rangeCount && inside(s.anchorNode)) lastRange = s.getRangeAt(0).cloneRange();
    if (slash) updateSlash();
    updatePh();
    hooks.onSelection?.();
  });
  root.addEventListener('blur', () => { setTimeout(updatePh); closeSlash(); });

  function changed() { refreshToc(); updatePh(); hooks.onChange(); if (root.querySelector('img[src^="data:"]')) externalizeSoon(); }
  // Ảnh còn nhúng base64 (trang cũ, ảnh dán vào, hoàn tác) → lưu thành file rồi thay bằng đường dẫn ngắn
  let extT = null, extBusy = false;
  const externalizeSoon = () => { clearTimeout(extT); extT = setTimeout(externalize, 300); };
  async function externalize() {
    if (!hooks.saveAsset || extBusy) return;
    const imgs = [...root.querySelectorAll('img[src^="data:image/"]')];
    if (!imgs.length) return;
    extBusy = true;
    const base = H.stack.length === 1 && H.i === 0;   // vừa mở trang, chưa sửa gì
    let n = 0;
    try {
      for (const i of imgs) {
        const s = i.getAttribute('src');
        const u = await hooks.saveAsset(s).catch(() => null);
        if (u && u !== s && i.isConnected && i.getAttribute('src') === s) { i.setAttribute('src', u); n++; }
      }
    } finally { extBusy = false; }
    if (!n) return;
    if (base && H.stack.length === 1) H.stack[0].html = root.innerHTML;   // để hoàn tác không mang base64 trở lại
    hooks.onChange();
  }

  function state() {
    const s = sel();
    const ok = s.rangeCount && inside(s.anchorNode);
    const li = ok && liOf(s.anchorNode);
    const ab = ok && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement).closest(ALIGNABLE);
    const al = ab && inside(ab) ? alignOf(ab) : 'left';
    const q = c => { try { return document.queryCommandState(c); } catch { return false; } };
    return {
      ok,
      block: ok ? currentBlockTag() : 'p',
      bold: ok && q('bold'), italic: ok && q('italic'), underline: ok && q('underline'), strikeThrough: ok && q('strikeThrough'),
      list: li ? kindOf(li.parentElement) : null,
      alignLeft: !!ok && al === 'left', alignCenter: al === 'center', alignRight: al === 'right', alignJustify: al === 'justify',
      cell: ok ? cellOf(s.anchorNode) : null
    };
  }

  return {
    load(html) {
      closeSlash();
      hideLinkBar();
      root.innerHTML = html && html.trim() ? html : '<p><br></p>';
      root.querySelectorAll('img.sel').forEach(i => i.classList.remove('sel'));
      // Bỏ khoảng trắng thừa giữa các khối (vì soạn thảo dùng white-space: pre-wrap)
      for (const c of [root, ...root.querySelectorAll('ul,ol,li,table,tbody,thead,tr')]) {
        [...c.childNodes].forEach(n => {
          if (n.nodeType !== 3 || n.data.trim()) return;
          if (c.tagName !== 'LI' || LIST.has(n.nextSibling?.nodeName) || LIST.has(n.previousSibling?.nodeName) || !n.nextSibling) n.remove();
        });
      }
      this.refreshLinks();
      refreshToc();
      H.stack = [{ html: root.innerHTML, sel: null }];
      H.i = 0;
      clearTimeout(H.timer); H.timer = null;
      lastRange = null;
      updatePh();
      if (root.querySelector('img[src^="data:"]')) externalize();
    },
    html() { return root.innerHTML.replace(/ class="sel"/g, '').replace(/<button class="tocx"[^>]*>×<\/button>/g, ''); },
    text() { return root.innerText; },
    focusBack() { restoreRange(); },   // quay lại chỗ con trỏ lần trước
    focusStart() { root.focus(); const f = root.firstElementChild; if (f) caretIn(f, 0); },
    exec(cmd) {
      restoreRange();
      if (cmd === 'undo') return undo();
      if (cmd === 'redo') return redo();
      if (cmd === 'ul' || cmd === 'ol' || cmd === 'todo') return toggleList(cmd);
      if (cmd === 'indent' || cmd === 'outdent') { const lis = selectedLis(); if (lis.length) op(() => lis.forEach(li => (cmd === 'indent' ? indent(li) : outdent(li)))); return; }
      if (cmd === 'table') return insertTable(3, 3);
      if (cmd === 'image') return pickImage();
      if (cmd === 'link') return insertLink();
      if (cmd === 'hr') return insertHr();
      if (cmd.startsWith('align')) return align(cmd.slice(5).toLowerCase());
      if (cmd === 'subpage') return insertSubpage();
      flushRec();
      document.execCommand(cmd);
      record(true);
      changed();
    },
    setBlock: tag => { restoreRange(); setBlock(tag); },
    color,
    tableAct: a => { restoreRange(); tableAct(a); },
    imageWidth(img, w) { op(() => { if (w) img.style.width = w; else img.removeAttribute('style'); }); },
    removeNode(n) { op(() => n.remove()); },
    state,
    refreshLinks() {
      root.querySelectorAll('.pagelink').forEach(a => {
        const t = hooks.pageTitle(a.dataset.page);
        a.classList.toggle('dead', t === null);
        a.textContent = t === null ? _t('Trang đã bị xóa') : t || _t('Không tiêu đề');
      });
    },
    updatePh,
    closeSlash
  };
}
