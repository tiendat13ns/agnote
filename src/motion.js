// Chuyển động dùng chung: vào/ra mượt cho popover, menu, hộp thoại, thông báo, đổi trang.
// - Đường cong gần với lò xo tắt dần (không nảy), nhanh lúc đầu, chậm lại khi tới nơi.
// - Ra = để lại một "bóng" mờ dần đúng chỗ cũ, còn phần tử thật ẩn ngay: không chặn thao tác,
//   mở lại liền được, và bóng luôn bắt đầu từ giá trị đang hiển thị (không giật).
// - Dùng translate/scale riêng lẻ nên không đè lên transform có sẵn (vd. toast căn giữa).
// - Người dùng bật "giảm chuyển động" của hệ điều hành: chỉ còn mờ dần, không trượt/phóng.
const Motion = (() => {
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = 'cubic-bezier(.2,.8,.2,1)';
  const EASE_OUT = 'cubic-bezier(.4,0,.6,1)';
  const reduced = () => mq.matches;

  function run(el, frames, o) {
    if (!el || !el.animate) return null;
    if (reduced()) frames = frames.map(f => ({ opacity: f.opacity ?? 1 }));
    return el.animate(frames, { duration: 180, easing: EASE, ...o });
  }
  const stop = el => el.getAnimations?.().forEach(a => a.cancel());

  // Hiện ra: trượt nhẹ từ hướng y (px) và phóng từ scale, neo ở origin (điểm bấm mở).
  function enter(el, { y = -4, x = 0, scale = 0.97, origin, duration = 180, delay = 0, fade = true } = {}) {
    if (!el) return null;
    stop(el);
    if (origin) el.style.transformOrigin = origin;
    return run(el, [
      { opacity: fade ? 0 : 1, translate: `${x}px ${y}px`, scale: String(scale) },
      { opacity: 1, translate: '0 0', scale: '1' }
    ], { duration, delay, fill: delay ? 'backwards' : 'none' });
  }

  // Biến mất: tạo bóng tại chỗ rồi cho bóng mờ đi theo đúng đường đã vào (đối xứng).
  // inner: bộ chọn phần tử con cần thu nhỏ (vd. '.box' của hộp thoại), còn lớp ngoài chỉ mờ.
  function leave(el, { y = -4, scale = 0.97, duration = 130, inner } = {}) {
    if (!el || el.hidden || !el.isConnected || !el.getClientRects().length) return;
    const cs = getComputedStyle(el);
    if (cs.position !== 'fixed' && cs.position !== 'absolute') return;   // chỉ làm bóng cho lớp nổi
    const g = el.cloneNode(true);
    const src = el.querySelectorAll('input,textarea'), dst = g.querySelectorAll('input,textarea');
    src.forEach((s, i) => { dst[i].value = s.value; if ('checked' in s) dst[i].checked = s.checked; });
    g.inert = true;
    g.setAttribute('aria-hidden', 'true');
    g.style.pointerEvents = 'none';
    g.classList.add('mo-ghost');
    g.style.zIndex = (parseInt(cs.zIndex) || 1) - 1;   // nằm dưới bản thật nếu nó vừa mở lại
    el.after(g);   // đứng sau bản thật nên $('#id') vẫn trỏ đúng bản thật
    const shrink = inner ? g.querySelector(inner) : g;
    const from = inner ? { opacity: +cs.opacity } : { opacity: +cs.opacity, translate: cs.translate === 'none' ? '0 0' : cs.translate, scale: cs.scale === 'none' ? '1' : cs.scale };
    const to = { opacity: 0, translate: `0 ${y}px`, scale: String(scale) };
    const done = () => g.remove();
    const a = run(g, inner ? [from, { opacity: 0 }] : [from, to], { duration, easing: EASE_OUT, fill: 'forwards' });
    if (inner && shrink) run(shrink, [{ translate: '0 0', scale: '1' }, { translate: `0 ${y}px`, scale: String(scale) }], { duration, easing: EASE_OUT, fill: 'forwards' });
    if (a) a.finished.then(done, done); else done();
    setTimeout(done, duration + 200);
  }

  // Xuất hiện lần lượt từng phần tử (vd. trang con khi mở nhánh).
  function stagger(els, o = {}) {
    [...els].slice(0, 14).forEach((el, i) => enter(el, { y: -3, scale: 1, duration: 200, delay: i * 18, ...o }));
  }

  // Nảy nhẹ khi xác nhận một hành động (đánh dấu xong...). Chỉ dùng khi chính người dùng vừa bấm.
  function pop(el) {
    if (!el || reduced()) return;
    el.animate([{ scale: '.7' }, { scale: '1.12', offset: 0.55 }, { scale: '1' }], { duration: 320, easing: EASE });
  }

  return { enter, leave, stagger, pop, reduced, EASE };
})();
