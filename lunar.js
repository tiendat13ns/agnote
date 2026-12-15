// Âm lịch Việt Nam (múi giờ +7), theo thuật toán và mã của Hồ Ngọc Đức.
// File này KHÔNG thuộc giấy phép MIT của agnote: dùng lại thì theo điều kiện của tác giả gốc (xem README, mục Giấy phép).
const Lunar = (() => {
  const INT = Math.floor, PI = Math.PI, dr = PI / 180, TZ = 7;

  function jdFromDate(dd, mm, yy) {
    const a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    return jd;
  }
  function newMoon(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T;
    let jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    const deltat = T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return jd1 + C1 - deltat;
  }
  function sunLongitude(jdn) {
    const T = (jdn - 2451545.0) / 36525, T2 = T * T;
    const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    let L = (L0 + DL) * dr;
    L -= PI * 2 * INT(L / (PI * 2));
    return L;
  }
  const newMoonDay = k => INT(newMoon(k) + 0.5 + TZ / 24);
  const sunLong = jdn => INT(sunLongitude(jdn - 0.5 - TZ / 24) / PI * 6);
  function month11(yy) {
    const k = INT((jdFromDate(31, 12, yy) - 2415021) / 29.530588853);
    const nm = newMoonDay(k);
    return sunLong(nm) >= 9 ? newMoonDay(k - 1) : nm;
  }
  function leapOffset(a11) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last, i = 1, arc = sunLong(newMoonDay(k + i));
    do { last = arc; i++; arc = sunLong(newMoonDay(k + i)); } while (arc !== last && i < 14);
    return i - 1;
  }
  const cache = new Map();
  function fromSolar(dd, mm, yy) {
    const ck = yy * 10000 + mm * 100 + dd;
    if (cache.has(ck)) return cache.get(ck);
    const day = jdFromDate(dd, mm, yy);
    const k = INT((day - 2415021.076998695) / 29.530588853);
    let start = newMoonDay(k + 1);
    if (start > day) start = newMoonDay(k);
    let a11 = month11(yy), b11 = a11, year;
    if (a11 >= start) { year = yy; a11 = month11(yy - 1); }
    else { year = yy + 1; b11 = month11(yy + 1); }
    const d = day - start + 1, diff = INT((start - a11) / 29);
    let leap = false, m = diff + 11;
    if (b11 - a11 > 365) {
      const lo = leapOffset(a11);
      if (diff >= lo) { m = diff + 10; if (diff === lo) leap = true; }
    }
    if (m > 12) m -= 12;
    if (m >= 11 && diff < 4) year -= 1;
    const r = { d, m, y: year, leap };
    cache.set(ck, r);
    return r;
  }

  const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  // Tên năm can chi theo ngôn ngữ (Mão = Mèo, Sửu = Trâu theo lịch Việt Nam)
  const EL = { en: ['Wood', 'Fire', 'Earth', 'Metal', 'Water'], es: ['Madera', 'Fuego', 'Tierra', 'Metal', 'Agua'] };
  const AN = { en: ['Rat', 'Buffalo', 'Tiger', 'Cat', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'],
    es: ['Rata', 'Búfalo', 'Tigre', 'Gato', 'Dragón', 'Serpiente', 'Caballo', 'Cabra', 'Mono', 'Gallo', 'Perro', 'Cerdo'] };
  const KAN = '甲乙丙丁戊己庚辛壬癸', SHI = '子丑寅卯辰巳午未申酉戌亥';
  function yearName(y) {
    const c = (y + 6) % 10, z = (y + 8) % 12, L = I18N.lang;
    if (L === 'en') return `${EL.en[c >> 1]} ${AN.en[z]}`;
    if (L === 'es') return `${AN.es[z]} de ${EL.es[c >> 1]}`;
    if (L === 'ja') return KAN[c] + SHI[z];
    return `${CAN[c]} ${CHI[z]}`;
  }
  const LEAP = { vi: 'N', en: 'L', es: 'B', ja: '閏' };

  // Ngày lễ: âm lịch (tháng-ngày) và dương lịch
  const LUNAR_DAYS = { '1-1': 'Tết Nguyên Đán', '1-2': 'Mùng 2 Tết', '1-3': 'Mùng 3 Tết', '1-15': 'Rằm tháng Giêng', '3-10': 'Giỗ Tổ Hùng Vương',
    '4-15': 'Lễ Phật Đản', '5-5': 'Tết Đoan Ngọ', '7-15': 'Lễ Vu Lan', '8-15': 'Tết Trung Thu', '12-23': 'Ông Công Ông Táo' };
  const SOLAR_DAYS = { '1-1': 'Tết Dương lịch', '2-14': 'Lễ Tình nhân', '3-8': 'Quốc tế Phụ nữ', '4-30': 'Giải phóng miền Nam', '5-1': 'Quốc tế Lao động',
    '9-2': 'Quốc khánh', '10-20': 'Phụ nữ Việt Nam', '11-20': 'Nhà giáo Việt Nam', '12-24': 'Đêm Giáng sinh', '12-25': 'Giáng sinh' };
  const OFF = new Set(['L1-1', 'L1-2', 'L1-3', 'L3-10', 'S1-1', 'S4-30', 'S5-1', 'S9-2']);   // ngày nghỉ lễ

  // Thông tin một ngày dương lịch (Date)
  function info(date) {
    const dd = date.getDate(), mm = date.getMonth() + 1, yy = date.getFullYear();
    const l = fromSolar(dd, mm, yy);
    const names = [];
    let off = false;
    if (!l.leap && LUNAR_DAYS[`${l.m}-${l.d}`]) { names.push(_t(LUNAR_DAYS[`${l.m}-${l.d}`])); off = off || OFF.has(`L${l.m}-${l.d}`); }
    if (l.m === 12 && !l.leap) {
      const t = new Date(yy, mm - 1, dd + 1), n = fromSolar(t.getDate(), t.getMonth() + 1, t.getFullYear());
      if (n.m === 1 && n.d === 1) names.push(_t('Giao thừa'));
    }
    if (SOLAR_DAYS[`${mm}-${dd}`]) { names.push(_t(SOLAR_DAYS[`${mm}-${dd}`])); off = off || OFF.has(`S${mm}-${dd}`); }
    return { ...l, label: l.d === 1 ? `${l.d}/${l.m}${l.leap ? LEAP[I18N.lang] : ''}` : String(l.d), short: `${l.d}/${l.m}${l.leap ? LEAP[I18N.lang] : ''}`,
      full: _t('{d}/{m}{leap} năm {y}', { d: l.d, m: l.m, leap: l.leap ? _t(' (nhuận)') : '', y: yearName(l.y) }), holiday: names.join(' · '), off };
  }

  return { fromSolar, info, yearName };
})();
