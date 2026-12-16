// Hồ sơ người dùng (tên + ảnh đại diện), màn hình chào lần đầu và hộp Cài đặt.
// Lưu trong settings.json: profile = { name, avatar (data URL ảnh vuông 256px, hoặc rỗng) }.
// Dùng các hàm của app.js (db, ask, toast, Theme, setLang, themePanelHtml…) lúc chạy, nên file này nạp trước app.js.
const Profile = (() => {
  let prof = { name: '', avatar: '' };

  // Chữ viết tắt: tiếng Việt lấy chữ đầu của tên (từ cuối), ngôn ngữ khác lấy đầu họ + đầu tên
  function initials(name) {
    const w = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!w.length) return '';
    const first = s => Array.from(s)[0].toUpperCase();
    if (I18N.lang === 'vi' || I18N.lang === 'ja' || w.length === 1) return first(w[w.length - 1]);
    return first(w[0]) + first(w[w.length - 1]);
  }
  const avatarHtml = (p, cls = '') => p.avatar
    ? `<img class="avatar ${cls}" src="${esc(p.avatar)}" alt="" draggable="false">`
    : `<span class="avatar ${cls}">${esc(initials(p.name)) || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0"/></svg>'}</span>`;

  // Vẽ lại ảnh đại diện ở thanh trên cùng
  function paint() {
    if (typeof renderToday === 'function') renderToday();
    const b = $('#meBtn');
    if (!b) return;
    b.querySelector('.av').innerHTML = avatarHtml(prof, 'sm');
  }
  function load(p) { prof = { name: '', avatar: '', ...(p || {}) }; paint(); }
  async function save(patch) {
    prof = { ...prof, ...patch };
    paint();
    try { await db.setSettings({ profile: prof }); } catch (e) { toast(_t('Không lưu được: {e}', { e: e.message })); }
  }

  // Chọn ảnh → cắt vuông ở giữa → thu về 256px
  async function pickAvatar() {
    const f = await pickImage();
    if (!f) return null;
    if (!f.type.startsWith('image/')) { toast(_t('Không đọc được ảnh này')); return null; }
    try {
      const url = URL.createObjectURL(f);
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      URL.revokeObjectURL(url);
      const s = Math.min(img.naturalWidth, img.naturalHeight), N = 256;
      const c = document.createElement('canvas');
      c.width = c.height = N;
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, N, N);
      return c.toDataURL('image/webp', 0.9);
    } catch { toast(_t('Không đọc được ảnh này')); return null; }
  }

  const greeting = () => { const h = new Date().getHours(); return h < 11 ? _t('Chào buổi sáng') : h < 14 ? _t('Chào buổi trưa') : h < 18 ? _t('Chào buổi chiều') : _t('Chào buổi tối'); };

  // ---------- Màn hình chào lần đầu ----------
  const FEATS = [
    ['page', _t('Ghi chú'), _t('Soạn thảo kiểu Word, gõ / để chèn')],
    ['board', _t('Bảng vẽ'), _t('Vẽ tay, sơ đồ, giấy note')],
    ['calendar', _t('Việc cần làm'), _t('Lịch ngày, tuần, tháng')]
  ];
  const OB_BAR = { color: '#00000000', symbolColor: '#3b2f4d', back: '#f1e6ff' }; // trong suốt để thấy nền pastel của #onboard
  function onboard() {
    return new Promise(done => {
      const ob = document.createElement('div');
      ob.id = 'onboard';
      let step = +(sessionStorage.getItem('np_ob_step') || 0);
      let draft = { name: prof.name, avatar: prof.avatar };
      ob.innerHTML = `
        <div class="ob-bg"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div>
        <div class="ob-drag"></div>
        <div class="ob-card">
          <section class="ob-step" data-s="0">
            <img class="ob-logo" src="logo.png" alt="" draggable="false">
            <h1>${_t('Chào mừng đến agnote')}</h1>
            <p class="ob-sub">${_t('Ghi chú, bảng vẽ và việc cần làm — gọn trong một chỗ, lưu ngay trên máy bạn.')}</p>
            <div class="ob-feats">${FEATS.map(([i, t, d]) => `<div><span class="ob-ic">${icon(i)}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
            <div class="ob-langs">${I18N.LANGS.map(([v, n]) => `<button data-lang="${v}" class="${I18N.lang === v ? 'on' : ''}">${n}</button>`).join('')}</div>
            <div class="ob-acts"><button class="ob-go" data-next>${_t('Bắt đầu')}<span class="ob-arrow">→</span></button></div>
          </section>
          <section class="ob-step" data-s="1">
            <div class="ob-avwrap"><span class="ob-av"></span><button class="ob-cam" title="${esc(_t('Chọn ảnh đại diện'))}">${icon('image')}</button></div>
            <div class="ob-avbtns"><button class="ob-pick"></button><button class="ob-rm">${_t('Xóa ảnh')}</button></div>
            <h1>${_t('Bạn tên là gì?')}</h1>
            <p class="ob-sub">${_t('Tên hiện ở lời chào, ảnh đại diện ở thanh trên cùng. Bạn đổi lại được bất cứ lúc nào trong Cài đặt.')}</p>
            <input class="ob-name" maxlength="40" autocomplete="off" spellcheck="false" placeholder="${esc(_t('Nhập tên của bạn'))}">
            <div class="ob-acts"><button class="ob-back" data-back>${_t('Quay lại')}</button><button class="ob-go" data-next>${_t('Tiếp tục')}<span class="ob-arrow">→</span></button></div>
          </section>
          <section class="ob-step" data-s="2">
            <h1 class="ob-hi"></h1>
            <p class="ob-sub">${_t('Chọn giao diện bạn thích. Đổi lại sau trong Cài đặt.')}</p>
            <div class="ob-modes">${[['light', _t('Sáng')], ['dark', _t('Tối')], ['system', _t('Theo Windows')]].map(([v, t]) => `<button data-mode="${v}"><span class="mk mk-${v}"><i></i><i></i><i></i></span>${t}</button>`).join('')}</div>
            <div class="ob-accents">${Theme.PRESETS.map(p => `<button data-hex="${p.hex}" title="${esc(p.label)}" style="--c:${p.hex}"></button>`).join('')}</div>
            <div class="ob-acts"><button class="ob-back" data-back>${_t('Quay lại')}</button><button class="ob-go" data-finish>${_t('Vào agnote')}<span class="ob-arrow">→</span></button></div>
          </section>
          <div class="ob-dots"><i></i><i></i><i></i></div>
        </div>`;
      document.body.append(ob);
      Theme.overrideBar(OB_BAR);
      const $o = s => ob.querySelector(s), nameIn = $o('.ob-name');
      nameIn.value = draft.name;

      function paintStep() {
        ob.querySelectorAll('.ob-step').forEach(s => { const n = +s.dataset.s; s.classList.toggle('on', n === step); s.classList.toggle('left', n < step); });
        ob.querySelectorAll('.ob-dots i').forEach((d, i) => d.classList.toggle('on', i === step));
        $o('.ob-av').innerHTML = avatarHtml(draft, 'xl');
        $o('.ob-pick').textContent = draft.avatar ? _t('Đổi ảnh đại diện') : _t('Chọn ảnh đại diện');
        $o('.ob-rm').hidden = !draft.avatar;
        $o('.ob-hi').textContent = draft.name.trim() ? _t('Rất vui được gặp bạn, {n}!', { n: draft.name.trim() }) : _t('Rất vui được gặp bạn!');
        const c = Theme.cfg;
        ob.style.setProperty('--ob', c.accent);
        ob.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === c.mode));
        ob.querySelectorAll('[data-hex]').forEach(b => b.classList.toggle('on', b.dataset.hex === c.accent.toLowerCase()));
        sessionStorage.setItem('np_ob_step', step);
        setTimeout(() => { if (step === 1) nameIn.focus(); else $o('.ob-step.on .ob-go')?.focus(); }, 380);
      }
      const go = n => { step = Math.max(0, Math.min(2, n)); paintStep(); };
      async function finish() {
        sessionStorage.removeItem('np_ob_step');
        await save({ name: draft.name.trim(), avatar: draft.avatar });
        ob.classList.add('out');
        setTimeout(() => Theme.overrideBar(null), 300);
        setTimeout(() => { ob.remove(); done(); }, 650);
        setTimeout(() => toast(draft.name.trim() ? `${greeting()}, ${draft.name.trim()}!` : `${greeting()}!`), 700);
      }

      ob.addEventListener('click', async e => {
        const l = e.target.closest('[data-lang]');
        if (l) { if (l.dataset.lang !== I18N.lang) { sessionStorage.setItem('np_ob_step', 0); I18N.set(l.dataset.lang); db.reload(); } return; }
        if (e.target.closest('[data-next]')) return go(step + 1);
        if (e.target.closest('[data-back]')) return go(step - 1);
        if (e.target.closest('[data-finish]')) return finish();
        if (e.target.closest('.ob-rm')) { draft.avatar = ''; return paintStep(); }
        if (e.target.closest('.ob-cam, .ob-av, .ob-pick')) { const a = await pickAvatar(); if (a) { draft.avatar = a; paintStep(); } return; }
        const m = e.target.closest('[data-mode]'), h = e.target.closest('[data-hex]');
        if (m) { Theme.set({ mode: m.dataset.mode }); paintStep(); }
        if (h) { Theme.set({ accent: h.dataset.hex }); paintStep(); }
      });
      nameIn.addEventListener('input', () => { draft.name = nameIn.value; if (!draft.avatar) $o('.ob-av').innerHTML = avatarHtml(draft, 'xl'); });
      ob.addEventListener('keydown', e => {
        // Chặn phím tắt của app (Ctrl+N, F1…) khi đang ở màn hình chào
        if (e.ctrlKey || e.metaKey || e.key === 'F1') { e.stopPropagation(); if (e.key !== 'a' && e.key !== 'c' && e.key !== 'v' && e.key !== 'x' && e.key !== 'z') e.preventDefault(); }
        if (e.key === 'Enter' && !e.target.closest('button')) { e.preventDefault(); step === 2 ? finish() : go(step + 1); }
      });
      requestAnimationFrame(() => { ob.classList.add('in'); paintStep(); });
    });
  }

  // ---------- Hộp Cài đặt ----------
  async function openSettings() {
    if (!$('#modal').hidden) return;
    hidePop();
    const box = $('#modal').querySelector('.box'), body = $('#mBody');
    box.classList.add('wide', 'set');
    const p = ask({
      msg: _t('Cài đặt'),
      html: `<div class="settings">
        <section class="st-prof">
          <div class="st-avwrap"><span class="st-av"></span></div>
          <div class="st-r">
            <label>${_t('Tên hiển thị')}<input class="st-name" maxlength="40" autocomplete="off" spellcheck="false" placeholder="${esc(_t('Nhập tên của bạn'))}"></label>
            <div class="st-btns"><button class="st-pick">${icon('image')}${_t('Đổi ảnh đại diện')}</button><button class="st-rm">${_t('Xóa ảnh')}</button></div>
          </div>
        </section>
        <div class="st-theme"></div>
        <div class="st-foot"><span class="st-ver"></span><button class="st-news">${icon('list')}${_t('Có gì mới')}</button><button class="st-upd">${icon('update')}${_t('Kiểm tra cập nhật')}</button><button class="st-replay">${_t('Xem lại màn hình chào')}</button></div>
      </div>`,
      buttons: [[_t('Đóng'), null, 'primary']]
    });
    const nameIn = body.querySelector('.st-name'), th = body.querySelector('.st-theme');
    nameIn.value = prof.name;
    const paintProf = () => { body.querySelector('.st-av').innerHTML = avatarHtml(prof, 'xl'); body.querySelector('.st-rm').hidden = !prof.avatar; };
    const paintTheme = () => { th.innerHTML = themePanelHtml(); bindThemePanel(th, paintTheme); };
    paintProf(); paintTheme();
    let t = null;
    nameIn.oninput = () => { prof.name = nameIn.value; paint(); if (!prof.avatar) paintProf(); clearTimeout(t); t = setTimeout(() => save({ name: nameIn.value.trim() }), 400); };
    body.querySelector('.st-pick').onclick = async () => { const a = await pickAvatar(); if (a) { await save({ avatar: a }); paintProf(); } };
    body.querySelector('.st-av').onclick = () => body.querySelector('.st-pick').click();
    body.querySelector('.st-rm').onclick = async () => { await save({ avatar: '' }); paintProf(); };
    // Phiên bản + kiểm tra bản mới
    const ver = body.querySelector('.st-ver'), ub = body.querySelector('.st-upd');
    db.appVersion?.().then(v => { ver.textContent = _t('Phiên bản {v}', { v: v.version }); });
    ub.onclick = async () => {
      ub.disabled = true;
      ub.lastChild.textContent = _t('Đang kiểm tra…');
      const r = (await db.updateCheck?.()) || { state: 'dev' };
      ub.disabled = false;
      ub.lastChild.textContent = _t('Kiểm tra cập nhật');
      if (r.state === 'dev') toast(_t('Chỉ kiểm tra cập nhật được ở bản cài đặt'));
      else if (r.state === 'latest') toast(_t('Bạn đang dùng bản mới nhất'));
      else if (r.state === 'fail') toast(_t('Không kiểm tra được cập nhật, thử lại sau'));
      else { updHidden.delete(r.version); renderUpdate(r); if (r.state === 'available') toast(_t('Có bản mới {v}', { v: r.version })); }
    };
    body.querySelector('.st-news').onclick = () => { $('#mBtns').lastElementChild.click(); setTimeout(openNews, 50); };
    body.querySelector('.st-replay').onclick = () => { $('#mBtns').lastElementChild.click(); setTimeout(() => onboard().then(Tour.start), 50); };
    await p;
    clearTimeout(t);
    if (nameIn.value.trim() !== prof.name || t) await save({ name: nameIn.value.trim() });
    box.classList.remove('wide', 'set');
    th.onclick = null;
  }

  return { OB_BAR, load, paint, onboard, openSettings, get: () => ({ ...prof }), initials, greeting };
})();
