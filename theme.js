// Bảng màu Devopags: cùng công thức với D:\devopags\vscode-theme\palette.js và web devopags.
// Một màu nhấn (hex) -> hue + chroma trong OKLCH -> toàn bộ màu giao diện.
const Theme = (() => {
  const MAX_CHROMA = 0.19;
  const DEFAULT = '#7b2cbf';
  const PRESETS = [
    { hex: DEFAULT, label: _t('Mặc định devopags') },
    { hex: '#7c3aed', label: _t('Tím') },
    { hex: '#2563eb', label: _t('Xanh dương') },
    { hex: '#0891b2', label: _t('Xanh lơ') },
    { hex: '#0d9488', label: _t('Xanh ngọc') },
    { hex: '#16a34a', label: _t('Xanh lá') },
    { hex: '#d97706', label: _t('Hổ phách') },
    { hex: '#ea580c', label: _t('Cam') },
    { hex: '#e11d48', label: _t('Hồng') },
    { hex: '#475569', label: _t('Xám') }
  ];

  // Gradient cho thanh bên. accent: màu nhấn đi kèm cho nút, liên kết… ở phần còn lại của app.
  // Các màu đều đủ đậm để chữ trắng đè lên vẫn đọc rõ.
  const GRADS = [
    { id: 'aurora', label: _t('Tím hồng'), accent: '#8b2fa8', css: 'linear-gradient(155deg,#ad45b9 0%,#92309f 26%,#6f2889 52%,#562d8c 76%,#5f43ab 100%)' },
    { id: 'blue', label: _t('Xanh dương'), accent: '#2563eb', css: 'linear-gradient(155deg,#2a74d6 0%,#1f5ccb 30%,#2146ab 60%,#2f3590 100%)' },
    { id: 'ocean', label: _t('Đại dương'), accent: '#0e7490', css: 'linear-gradient(155deg,#0f7d86 0%,#116a90 35%,#1c4f92 68%,#2b3a84 100%)' },
    { id: 'sunset', label: _t('Hoàng hôn'), accent: '#c2366b', css: 'linear-gradient(155deg,#c44a36 0%,#b93359 32%,#8d2c7c 66%,#59307f 100%)' },
    { id: 'night', label: _t('Đêm'), accent: '#6d5ae0', css: 'linear-gradient(155deg,#3d3f95 0%,#2a2a6b 38%,#1f1b4a 70%,#3a1f5e 100%)' }
  ];

  function toLinear(c) {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }
  function accentFromHex(hex) {
    const [r, g, b] = [1, 3, 5].map(i => toLinear(parseInt(hex.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    const hue = ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360;
    return { hue, chroma: Math.min(Math.hypot(a, bb), MAX_CHROMA) };
  }
  function oklch(L, C, h) {
    const rad = (h * Math.PI) / 180;
    const a = C * Math.cos(rad), b = C * Math.sin(rad);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
    ].map(c => {
      const v = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
      return Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0');
    });
    return `#${rgb.join('')}`;
  }
  function palette({ hue: H, chroma: C }, dark, soft) {
    const k = n => C * n;
    if (!dark) return {
      background: oklch(soft ? 0.95 : 0.975, k(0.07), H),
      foreground: oklch(soft ? 0.38 : 0.34, k(0.17), H),
      card: oklch(soft ? 0.965 : 0.995, k(soft ? 0.05 : 0.02), H),
      primary: oklch(0.52, C, H),
      primaryForeground: '#ffffff',
      primaryDark: oklch(0.42, k(0.9), H),
      primarySoft: oklch(soft ? 0.925 : 0.955, k(0.14), H),
      muted: oklch(soft ? 0.93 : 0.955, k(0.08), H),
      mutedForeground: oklch(0.5, k(0.16), H),
      border: oklch(soft ? 0.87 : 0.9, k(0.16), H),
      ring: oklch(0.62, C, H),
      surface: oklch(soft ? 0.94 : 0.965, k(0.09), H),
      ink: oklch(soft ? 0.3 : 0.24, k(0.2), H)
    };
    return {
      background: oklch(soft ? 0.22 : 0.18, k(0.13), H),
      foreground: oklch(soft ? 0.88 : 0.96, k(0.05), H),
      card: oklch(soft ? 0.245 : 0.215, k(0.16), H),
      primary: oklch(soft ? 0.72 : 0.76, k(0.85), H),
      primaryForeground: oklch(0.2, k(0.25), H),
      primaryDark: oklch(0.85, k(0.55), H),
      primarySoft: oklch(soft ? 0.32 : 0.29, k(0.3), H),
      muted: oklch(soft ? 0.29 : 0.26, k(0.18), H),
      mutedForeground: oklch(soft ? 0.74 : 0.8, k(0.13), H),
      border: oklch(soft ? 0.38 : 0.35, k(0.25), H),
      ring: oklch(soft ? 0.72 : 0.76, k(0.85), H),
      surface: oklch(soft ? 0.235 : 0.2, k(0.14), H),
      ink: soft ? oklch(0.92, k(0.04), H) : '#ffffff'
    };
  }

  let cfg = { mode: 'system', accent: DEFAULT, soft: false, grad: '' };
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const isHex = s => /^#[0-9a-f]{6}$/i.test(s || '');

  function apply() {
    const dark = cfg.mode === 'dark' || (cfg.mode === 'system' && mq.matches);
    const p = palette(accentFromHex(isHex(cfg.accent) ? cfg.accent : DEFAULT), dark, cfg.soft);
    const vars = {
      '--bg': p.background, '--page': p.card, '--ink': p.foreground, '--strong': p.ink,
      '--mut': p.mutedForeground, '--line': p.border, '--hov': p.muted, '--surface': p.surface,
      '--acc': p.primary, '--acc-ink': p.primaryForeground, '--acc-dark': p.primaryDark,
      '--accs': p.primarySoft, '--ring': p.ring
    };
    const root = document.documentElement;
    for (const k in vars) root.style.setProperty(k, vars[k]);
    root.style.colorScheme = dark ? 'dark' : 'light';
    root.dataset.mode = dark ? 'dark' : 'light';
    const g = GRADS.find(x => x.id === cfg.grad);
    if (g) { root.dataset.grad = g.id; root.style.setProperty('--grad', g.css); } else delete root.dataset.grad;
    bar = { color: p.card, symbolColor: p.foreground };
    pushBar();
  }
  // Thanh tiêu đề (3 nút cửa sổ) theo màu giao diện; màn hình chào nền tối thì tạm ghi đè màu riêng
  let bar = null, barOverride = null;
  const pushBar = () => window.store?.setTitleBar?.(barOverride || bar);
  // Đổi sáng ↔ tối: chụp màn hình cũ rồi hòa dần sang màu mới (tránh chớp sáng đột ngột)
  const smooth = () => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return apply();
    document.startViewTransition(apply);
  };
  const isDark = c => c.mode === 'dark' || (c.mode === 'system' && mq.matches);
  mq.addEventListener('change', () => cfg.mode === 'system' && smooth());

  return {
    PRESETS, GRADS, DEFAULT, isHex,
    get cfg() { return cfg; },
    init(c) { cfg = { ...cfg, ...(c || {}) }; apply(); },
    overrideBar(o) { barOverride = o || null; if (barOverride || bar) pushBar(); },
    set(c) {
      const before = isDark(cfg), g0 = cfg.grad;
      if (c.accent && !c.grad) c = { ...c, grad: '' };   // chọn màu trơn thì thôi gradient
      cfg = { ...cfg, ...c };
      (isDark(cfg) !== before || c.soft !== undefined || cfg.grad !== g0 ? smooth : apply)();
      window.store?.setSettings?.({ theme: cfg });
    }
  };
})();
