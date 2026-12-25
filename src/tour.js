// Gợi ý cho người mới: sau màn hình chào, làm sáng lần lượt từng chỗ trong app kèm một ô giải thích ngắn.
// Chạy một lần ở lần mở đầu tiên; xem lại bằng "Xem lại màn hình chào" trong Cài đặt.
const Tour = (() => {
  const at = s => document.querySelector(s);
  // look: dáng mũi tên (mỗi bước một dáng, xem LOOKS), dy: ô giải thích nằm thấp (+) hay cao (-) hơn chỗ được chỉ để mũi tên có độ cong
  // on: các phần tử được làm sáng (gộp thành một khung). Chỗ nào đang ẩn thì bỏ qua cả bước đó.
  const STEPS = [
    { on: () => [at('.newrow')], side: 'right', look: 'loop', dy: 70, t: _t('Tạo trang ở đây'), d: _t('<b>Trang mới</b> để ghi chú. <b>Trang vẽ</b> để vẽ tay, vẽ sơ đồ hoặc dán giấy note.') },
    { on: () => [at('#tasksBtn')], side: 'right', look: 'spring', dy: 70, t: _t('Việc cần làm'), d: _t('Ghi việc theo ngày, tuần, tháng, kèm lịch âm.') },
    { on: () => [...document.querySelectorAll('#nav .row[draggable]')].slice(0, 5), side: 'right', look: 'dash', dy: 90, t: _t('Danh sách trang'), d: _t('Kéo thả để sắp xếp hoặc lồng trang vào nhau. <b>Chuột phải</b> vào một trang để ghim, xuất file hoặc mở hai trang cạnh nhau.') },
    { on: () => [at('#toolbar')], side: 'bottom', look: 'wave', t: _t('Trình bày ghi chú'), d: _t('Bôi đen chữ rồi bấm nút ở đây, hoặc gõ <b>/</b> ngay trong trang để chèn bảng, ảnh, checklist. Mọi thứ tự lưu.') },
    { on: () => [at('#helpBtn')], side: 'right', look: 'sweep', dy: -260, t: _t('Khi cần xem lại'), d: _t('Hướng dẫn đầy đủ nằm ở đây, hoặc nhấn <b>F1</b>. Muốn đổi tên, màu sắc hay ngôn ngữ thì bấm ảnh đại diện ở thanh trên cùng.') }
  ];
  const PAD = 6, GAP = 150, EDGE = 12;
  let root = null, stop = null;

  function rectOf(s) {
    const rs = s.on().filter(Boolean).map(e => e.getBoundingClientRect()).filter(r => r.width && r.height);
    if (!rs.length) return null;
    const x = Math.max(2, Math.min(...rs.map(r => r.left)) - PAD), y = Math.max(2, Math.min(...rs.map(r => r.top)) - PAD);
    const r = Math.min(innerWidth - 2, Math.max(...rs.map(q => q.right)) + PAD), b = Math.min(innerHeight - 2, Math.max(...rs.map(q => q.bottom)) + PAD);
    return { x, y, r, b, w: r - x, h: b - y };
  }

  // Mũi tên kiểu vẽ tay từ điểm a tới điểm b: một đường cong nền cộng thêm dáng riêng của từng bước.
  // Dáng tính theo hai trục của đường nối a→b: f dọc theo đường, g vuông góc (về phía đang cong).
  const { sin, cos, PI } = Math;
  const turns = (n, w, r) => t => {   // n vòng xoắn trong khoảng giữa rộng w: cộng chuyển động tròn nên nối liền, không gãy
    const q = Math.max(0, Math.min(1, (t - 0.5 + w / 2) / w)), th = (q - sin(q * 2 * PI) / (2 * PI) * 0.5 / n) * 2 * PI * n;
    return [r * sin(th), r * (1 - cos(th))];
  };
  const LOOKS = {
    loop: { bend: 34, at: turns(1, 0.36, 19) },
    dash: { bend: 0, at: t => [0, -30 * sin(t * 2 * PI)] },
    wave: { bend: 22, at: t => [0, 12 * sin(t * 2 * PI * 3) * Math.pow(sin(PI * t), 0.8)] },
    spring: { bend: 20, at: turns(4, 0.66, 13) },
    sweep: { bend: 92, at: () => [0, 0] }
  };
  function drawArrow(svg, a, b, way, look) {
    const N = 140, L = LOOKS[look], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    if (len < 46) { svg.innerHTML = ''; return; }
    const k = Math.min(1, len / 150), ux = dx / len, uy = dy / len, pts = [];   // chỗ hẹp thì dáng nhỏ lại theo
    for (let n = 0; n <= N; n++) {
      const t = n / N, [f, g] = L.at(t), p = way * k * (g + L.bend * 2 * t * (1 - t)), q = t * len + f * k;
      pts.push([a.x + ux * q - uy * p, a.y + uy * q + ux * p]);
    }
    const n1 = v => v.toFixed(1), [x0, y0] = pts[N - 8], ang = Math.atan2(b.y - y0, b.x - x0), solid = look === 'sweep', H = solid ? 17 : 14;
    const tip = v => `${n1(b.x - H * cos(ang + v))} ${n1(b.y - H * sin(ang + v))}`;
    const d = 'M' + pts.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L');
    // Nét đứt: nét thật đứng yên, mặt nạ chạy dọc theo đường để hé ra dần
    svg.innerHTML = (look === 'dash' ? `<mask id="trM" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><path class="ink" pathLength="1" stroke="#fff" stroke-width="12" d="${d}"/></mask><path class="dashed" mask="url(#trM)" d="${d}"/>` : `<path class="ink" pathLength="1" d="${d}"/>`)
      + `<path class="tip${solid ? ' solid' : ''}" d="M${tip(solid ? 0.42 : 0.55)}L${n1(b.x)} ${n1(b.y)}L${tip(solid ? -0.42 : -0.5)}${solid ? 'Z' : ''}"/>`;
  }

  function start() {
    if (root) return;
    if (!at('#modal').hidden) { setTimeout(start, 600); return; }   // đang mở hộp thoại: đợi đóng rồi mới chỉ
    hidePop();
    setCollapsed(false, false);
    const steps = STEPS.filter(rectOf);
    if (!steps.length) return;
    const app = at('#app');
    let i = 0;
    root = document.createElement('div');
    root.id = 'tour';
    root.innerHTML = `<div class="tr-hole"></div><svg class="tr-svg" aria-hidden="true"></svg>
      <div class="tr-card" role="dialog" aria-modal="true" aria-labelledby="trT" aria-describedby="trD">
        <b id="trT"></b><p id="trD"></p>
        <div class="tr-foot"><span class="tr-n"></span><button class="tr-skip">${_t('Bỏ qua')}</button><button class="tr-back">${_t('Quay lại')}</button><button class="tr-next primary"></button></div>
      </div>`;
    document.body.append(root);
    const hole = root.querySelector('.tr-hole'), card = root.querySelector('.tr-card'), svg = root.querySelector('.tr-svg');
    const back = root.querySelector('.tr-back'), next = root.querySelector('.tr-next'), skip = root.querySelector('.tr-skip');

    function place() {
      const s = steps[i], t = rectOf(s);
      if (!t) return;
      Object.assign(hole.style, { left: t.x + 'px', top: t.y + 'px', width: t.w + 'px', height: t.h + 'px' });
      const w = card.offsetWidth, h = card.offsetHeight, fit = (v, max) => Math.max(EDGE, Math.min(v, max - EDGE));
      if (s.side === 'right') {
        const cy = t.y + t.h / 2, left = fit(t.r + GAP, innerWidth - w), top = fit(cy + s.dy - (s.dy < 0 ? 0 : 20), innerHeight - h);
        Object.assign(card.style, { left: left + 'px', top: top + 'px' });
        const low = top + h / 2 > cy;   // ô nằm dưới thì cong vòng lên, nằm trên thì cong vòng xuống
        drawArrow(svg, { x: left - 8, y: low ? top + Math.min(44, h / 2) : top + h - 40 }, { x: t.r + 9, y: cy }, low ? 1 : -1, s.look);
      } else {
        const left = fit(t.x + 190, innerWidth - w), top = fit(t.b + 132, innerHeight - h);
        Object.assign(card.style, { left: left + 'px', top: top + 'px' });
        drawArrow(svg, { x: left + 70, y: top - 8 }, { x: Math.max(t.x + 40, left - 40), y: t.b + 9 }, 1, s.look);
      }
    }
    function show(n) {
      i = Math.max(0, Math.min(steps.length - 1, n));
      const s = steps[i], last = i === steps.length - 1;
      root.querySelector('#trT').textContent = s.t;
      root.querySelector('#trD').innerHTML = s.d;
      root.querySelector('.tr-n').textContent = `${i + 1}/${steps.length}`;
      back.hidden = !i;
      skip.hidden = last;
      next.textContent = last ? _t('Bắt đầu dùng') : _t('Tiếp tục');
      place();
      svg.classList.remove('draw');
      svg.getBoundingClientRect();   // chạy lại nét vẽ từ đầu cho bước này
      svg.classList.add('draw');
      Motion.enter(card, { x: s.side === 'right' ? -8 : 0, y: s.side === 'right' ? 0 : -8, scale: 0.98, duration: 240, origin: s.side === 'right' ? 'left center' : 'center top' });
      next.focus({ preventScroll: true });
    }
    // Phím: Enter hoặc → đi tiếp, ← quay lại, Esc bỏ qua. Phím tắt của app bị chặn cho tới khi xong.
    const key = e => {
      if (e.key === 'Tab') return;
      e.stopPropagation();
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('.tr-card button')) return;
      e.preventDefault();
      if (e.key === 'Escape') stop();
      else if (e.key === 'ArrowRight' || e.key === 'Enter') go(i + 1);
      else if (e.key === 'ArrowLeft') go(i - 1);
    };
    const go = n => (n >= steps.length ? stop() : show(n));
    const ro = new ResizeObserver(() => place());
    stop = () => {
      removeEventListener('keydown', key, true);
      removeEventListener('resize', place);
      ro.disconnect();
      app.inert = false;
      const r = root;
      root = null;
      r.classList.remove('in');
      r.style.pointerEvents = 'none';
      setTimeout(() => r.remove(), 220);
    };
    next.onclick = () => go(i + 1);
    back.onclick = () => go(i - 1);
    skip.onclick = () => stop();
    addEventListener('keydown', key, true);
    addEventListener('resize', place);
    [at('#nav'), at('#toolbar')].forEach(e => ro.observe(e));   // thẻ cập nhật hiện ra giữa chừng sẽ đẩy các nút đi chỗ khác
    app.inert = true;
    show(0);
    requestAnimationFrame(() => root?.classList.add('in'));
  }

  return { start };
})();
