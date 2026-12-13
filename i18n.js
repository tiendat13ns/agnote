// Đa ngôn ngữ: tiếng Việt là ngôn ngữ gốc trong code; lang/*.js chứa bản dịch.
// _t('chuỗi tiếng Việt', { n: 3 }) → chuỗi đã dịch, {n} được thay bằng tham số.
const I18N_DICT = {}, I18N_HELP = {}, I18N_WELCOME = {};
const I18N = (() => {
  const LANGS = [['vi', 'Tiếng Việt'], ['en', 'English'], ['es', 'Español'], ['ja', '日本語']];
  const LOCALE = { vi: 'vi-VN', en: 'en-US', es: 'es-ES', ja: 'ja-JP' };
  let lang = localStorage.getItem('np_lang');
  if (!LANGS.some(l => l[0] === lang)) {
    // Người đang dùng sẵn (đã có dữ liệu) giữ tiếng Việt; người mới thì theo ngôn ngữ Windows
    const existing = Object.keys(localStorage).some(k => k.startsWith('np_'));
    const nav = (navigator.language || '').toLowerCase();
    lang = existing || nav.startsWith('vi') ? 'vi' : nav.startsWith('es') ? 'es' : nav.startsWith('ja') ? 'ja' : 'en';
    localStorage.setItem('np_lang', lang);
  }
  document.documentElement.lang = lang;

  function t(s, p) {
    let r = (lang !== 'vi' && I18N_DICT[lang] && I18N_DICT[lang][s]) || s;
    if (p) r = r.replace(/\{(\w+)\}/g, (m, k) => (p[k] !== undefined ? p[k] : m));
    return r;
  }

  // Dịch các chữ cố định trong index.html (chữ trong nút, title, placeholder)
  function applyStatic(root) {
    if (lang === 'vi') return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    for (const n of nodes) {
      const s = n.data.trim();
      if (s && t(s) !== s) n.data = n.data.replace(s, t(s));
    }
    root.querySelectorAll('[title],[placeholder]').forEach(el => {
      for (const a of ['title', 'placeholder']) { const v = el.getAttribute(a); if (v && t(v) !== v) el.setAttribute(a, t(v)); }
    });
  }

  // ---------- Ngày tháng theo ngôn ngữ ----------
  const VI_DOW = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const VI_DOW_S = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const loc = () => LOCALE[lang];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const ref = i => new Date(2023, 0, 1 + i);           // 1/1/2023 là Chủ nhật
  const fmt = {
    dow: i => (lang === 'vi' ? VI_DOW[i] : cap(new Intl.DateTimeFormat(loc(), { weekday: 'long' }).format(ref(i)))),
    dowShort: i => (lang === 'vi' ? VI_DOW_S[i] : lang === 'ja' ? new Intl.DateTimeFormat('ja-JP', { weekday: 'short' }).format(ref(i)) : cap(new Intl.DateTimeFormat(loc(), { weekday: 'short' }).format(ref(i)).replace('.', ''))),
    // ngày/tháng ngắn: 13/12 (vi, es) · 12/13 (en, ja)
    dm: d => (lang === 'en' || lang === 'ja' ? `${d.getMonth() + 1}/${d.getDate()}` : `${d.getDate()}/${d.getMonth() + 1}`),
    dmy: d => (lang === 'en' ? `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}` : lang === 'ja' ? `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}` : `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`),
    // khoảng ngày trong tuần: 14/12 – 20/12/2026 · 12/14 – 12/20/2026 · 2026/12/14 – 12/20
    span: (a, b) => (lang === 'ja' ? `${a.getFullYear()}/${a.getMonth() + 1}/${a.getDate()} – ${b.getMonth() + 1}/${b.getDate()}` : `${fmt.dm(a)} – ${fmt.dmy(b)}`),
    month: (y, m) => (lang === 'vi' ? `Tháng ${m + 1}, ${y}` : cap(new Intl.DateTimeFormat(loc(), { month: 'long', year: 'numeric' }).format(new Date(y, m, 1)))),
    full: d => (lang === 'vi' ? `${VI_DOW[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}` : cap(new Intl.DateTimeFormat(loc(), { dateStyle: 'full' }).format(d)))
  };

  return {
    LANGS, t, applyStatic, fmt,
    get lang() { return lang; },
    set(l) { if (LANGS.some(x => x[0] === l)) localStorage.setItem('np_lang', l); }
  };
})();
const _t = I18N.t;
