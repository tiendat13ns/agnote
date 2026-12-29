// Xuất ghi chú ra file Word (.docx). File .docx là một gói zip chứa vài file XML; ở đây tự tạo, không cần thư viện.
// toDocx(root, { title, lang, load }) -> data URL. load(src) trả về ảnh dạng data URL
const Docx = (() => {
  const PAGE_W = 9026;               // bề rộng phần chữ trên khổ A4, lề 2,54 cm (đơn vị 1/20 pt)
  const EMU = 635;                   // 1/20 pt = 635 EMU
  const LINK = '0563C1', GREY = '7F7F7F';
  const x = s => String(s).toWellFormed().replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff\u200b]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" mc:Ignorable="w14"';
  const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

  // Màu CSS -> RRGGBB; màu trong suốt được trộn với nền trắng của trang giấy
  function hex(css) {
    const m = /^rgba?\(([^)]+)\)$/.exec(css || '');
    let c, a = 1;
    if (m) { const v = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); c = v.slice(0, 3); a = v[3] ?? 1; }
    else {
      const h = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(css || '');
      if (!h) return '';
      const s = h[1].length === 3 ? [...h[1]].map(k => k + k).join('') : h[1];
      c = [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16));
    }
    if (!a || c.some(isNaN)) return '';
    return c.map(v => Math.round(v * a + 255 * (1 - a)).toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  const ORD = ['decimal', 'lowerLetter', 'lowerRoman'];
  // 0–2: danh sách số (1. a. i.), 3: gạch đầu dòng. Mỗi danh sách số dùng một w:num riêng để đếm lại từ đầu
  function numbering(nums) {
    const lvls = f => Array.from({ length: 9 }, (_, i) => `<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="${f || 'bullet'}"/><w:lvlText w:val="${f ? `%${i + 1}.` : '–'}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${425 * (i + 1)}" w:hanging="425"/></w:pPr></w:lvl>`).join('');
    return `${HEAD}<w:numbering ${NS}>` + [...ORD, ''].map((f, i) => `<w:abstractNum w:abstractNumId="${i}"><w:multiLevelType w:val="hybridMultilevel"/>${lvls(f)}</w:abstractNum>`).join('') +
      nums.map((n, i) => `<w:num w:numId="${i + 1}"><w:abstractNumId w:val="${n.abs}"/>${n.abs < 3 ? `<w:lvlOverride w:ilvl="${n.lvl}"><w:startOverride w:val="${n.start}"/></w:lvlOverride>` : ''}</w:num>`).join('') + '</w:numbering>';
  }
  function styles(lang) {
    const head = (n, sz, before) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="9"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="${before}" w:after="80"/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/><w:bCs/><w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr></w:style>`;
    const para = (id, name, p, r = '') => `<w:style w:type="paragraph" w:customStyle="1" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr>${p}</w:pPr><w:rPr>${r}</w:rPr></w:style>`;
    return `${HEAD}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Yu Gothic"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="${lang}" w:eastAsia="ja-JP"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>` +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
      '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:uiPriority w:val="99"/><w:semiHidden/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="10"/><w:qFormat/><w:pPr><w:spacing w:after="240"/></w:pPr><w:rPr><w:b/><w:bCs/><w:sz w:val="48"/><w:szCs w:val="48"/></w:rPr></w:style>' +
      head(1, 36, 320) + head(2, 30, 260) + head(3, 26, 200) +
      [1, 2, 3].map(n => `<w:style w:type="paragraph" w:styleId="TOC${n}"><w:name w:val="toc ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="39"/><w:pPr><w:spacing w:after="40"/><w:ind w:left="${(n - 1) * 240}"/></w:pPr></w:style>`).join('') +
      para('Quote1', 'agnote Quote', '<w:pBdr><w:left w:val="single" w:sz="18" w:space="10" w:color="BFBFBF"/></w:pBdr><w:ind w:left="284"/>', '<w:color w:val="595959"/>') +
      para('Code1', 'agnote Code', '<w:shd w:val="clear" w:color="auto" w:fill="F3F3F5"/><w:spacing w:before="80" w:after="120" w:line="252" w:lineRule="auto"/>', '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:noProof/><w:sz w:val="21"/><w:szCs w:val="21"/>') +
      `<w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/><w:uiPriority w:val="99"/><w:rPr><w:color w:val="${LINK}"/><w:u w:val="single"/></w:rPr></w:style></w:styles>`;
  }

  // ---------- zip (nén bằng CompressionStream có sẵn trong Chromium) ----------
  const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc32 = b => { let c = ~0; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
  async function zip(files) {
    const parts = [], dir = [];
    let at = 0;
    const rec = (len, f) => { const d = new DataView(new ArrayBuffer(len)); f(d); return new Uint8Array(d.buffer); };
    for (const [name, data] of files) {
      const raw = typeof data === 'string' ? new TextEncoder().encode(data) : data, n = new TextEncoder().encode(name), crc = crc32(raw);
      const body = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
      const common = (d, o) => { d.setUint16(o, 20, true); d.setUint16(o + 2, 0x800, true); d.setUint16(o + 4, 8, true); d.setUint16(o + 6, 0, true); d.setUint16(o + 8, 0x21, true); d.setUint32(o + 10, crc, true); d.setUint32(o + 14, body.length, true); d.setUint32(o + 18, raw.length, true); d.setUint16(o + 22, n.length, true); };
      parts.push(rec(30, d => { d.setUint32(0, 0x04034b50, true); common(d, 4); }), n, body);
      const off = at;
      dir.push(rec(46, d => { d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); common(d, 6); d.setUint32(42, off, true); }), n);
      at += 30 + n.length + body.length;
    }
    const size = dir.reduce((s, d) => s + d.length, 0);
    const end = rec(22, d => { d.setUint32(0, 0x06054b50, true); d.setUint16(8, files.length, true); d.setUint16(10, files.length, true); d.setUint32(12, size, true); d.setUint32(16, at, true); });
    return new Blob([...parts, ...dir, end], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  const readBlob = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(b); });

  // ---------- Ảnh: Word chỉ chắc chắn mở được PNG, JPG, GIF; loại khác thì đổi sang PNG ----------
  async function picture(img, load) {
    try {
      let url = await load(img.getAttribute('src') || '');
      const im = new Image();
      im.src = url;
      await im.decode();
      if (!/^data:image\/(png|jpe?g|gif);base64,/i.test(url)) {
        const c = document.createElement('canvas');
        c.width = im.naturalWidth; c.height = im.naturalHeight;
        c.getContext('2d').drawImage(im, 0, 0);
        url = c.toDataURL('image/png');
      }
      const ext = /^data:image\/(\w+)/.exec(url)[1].toLowerCase().replace('jpeg', 'jpg');
      return { ext, bytes: Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0)), w: im.naturalWidth, h: im.naturalHeight };
    } catch { return null; }
  }

  async function build(root, { title = '', lang = 'vi-VN', load }) {
    const rels = [], media = [], nums = [], pics = new Map();
    let mark = 0;
    const rel = (type, target, ext) => { rels.push(`<Relationship Id="rId${rels.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${type}" Target="${x(target)}"${ext ? ' TargetMode="External"' : ''}/>`); return 'rId' + rels.length; };
    rel('styles', 'styles.xml'); rel('numbering', 'numbering.xml'); rel('settings', 'settings.xml');
    const full = root.clientWidth || 730;
    for (const img of root.querySelectorAll('img')) {
      const p = await picture(img, load);
      if (!p) continue;
      p.id = rel('image', `media/image${media.length + 1}.${p.ext}`);
      media.push([`word/media/image${media.length + 1}.${p.ext}`, p.bytes]);
      const shown = img.getBoundingClientRect().width || p.w;   // giữ đúng tỉ lệ so với bề rộng trang như trong app
      p.cx = Math.max(1, Math.round(Math.min(1, shown / full) * PAGE_W * EMU));
      p.cy = Math.max(1, Math.round(p.cx * p.h / p.w));
      const tall = 13000 * EMU;   // ảnh dọc quá dài: thu lại cho vừa một trang
      if (p.cy > tall) { p.cx = Math.round(p.cx * tall / p.cy); p.cy = tall; }
      pics.set(img, p);
    }

    // ---------- Chữ trong dòng ----------
    const rpr = f => (f.link ? '<w:rStyle w:val="Hyperlink"/>' : '') + (f.code ? '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>' : '') +
      (f.b ? '<w:b/><w:bCs/>' : '') + (f.i ? '<w:i/><w:iCs/>' : '') + (f.s ? '<w:strike/>' : '') + (f.code ? '<w:noProof/>' : '') + (f.color ? `<w:color w:val="${f.color}"/>` : '') +
      (f.u ? '<w:u w:val="single"/>' : '') + (f.bg || f.code ? `<w:shd w:val="clear" w:color="auto" w:fill="${f.bg || 'F0F0F3'}"/>` : '');
    const run = (inner, f = {}) => { const p = rpr(f); return `<w:r>${p ? `<w:rPr>${p}</w:rPr>` : ''}${inner}</w:r>`; };
    const text = (s, f) => run(s.split(/(\t|\n)/).map(t => (t === '\t' ? '<w:tab/>' : t === '\n' ? '<w:br/>' : t ? `<w:t xml:space="preserve">${x(t)}</w:t>` : '')).join(''), f);
    const drawing = p => { const n = ++mark; return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${p.cx}" cy="${p.cy}"/><wp:docPr id="${n}" name="Picture ${n}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${n}" name="Picture ${n}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${p.id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${p.cx}" cy="${p.cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`; };
    function format(n, f) {
      const t = n.tagName, st = n.style, o = { ...f };
      if (t === 'B' || t === 'STRONG' || t === 'TH' || +st.fontWeight >= 600 || st.fontWeight === 'bold') o.b = 1;
      if (t === 'I' || t === 'EM' || st.fontStyle === 'italic') o.i = 1;
      const deco = st.textDecoration + st.textDecorationLine;
      if (t === 'U' || deco.includes('underline')) o.u = 1;
      if (/^(S|STRIKE|DEL)$/.test(t) || deco.includes('line-through')) o.s = 1;
      if (t === 'CODE') o.code = 1;
      const c = hex(st.color || (t === 'FONT' && n.getAttribute('color'))), bg = hex(st.backgroundColor);
      if (c) o.color = c;
      if (bg) o.bg = bg;
      return o;
    }
    const BLOCK = /^(P|DIV|H[1-6]|UL|OL|TABLE|PRE|BLOCKQUOTE|HR)$/;

    // ---------- Khối ----------
    const jc = n => ({ center: 'center', right: 'right', justify: 'both' }[n.style?.textAlign] || '');
    // Thứ tự các thẻ trong w:pPr là bắt buộc: pStyle, numPr, pBdr, spacing, ind, jc
    const P = (c, runs) => `<w:p><w:pPr>${c.style ? `<w:pStyle w:val="${c.style}"/>` : ''}${c.num ? `<w:numPr><w:ilvl w:val="${c.lvl}"/><w:numId w:val="${c.num}"/></w:numPr>` : ''}${c.bdr || ''}${c.sp || ''}${c.ind || ''}${c.jc ? `<w:jc w:val="${c.jc}"/>` : ''}</w:pPr>${runs}</w:p>`;
    // Gom nội dung của n thành các đoạn văn: chữ liền nhau vào một đoạn, gặp khối con thì ngắt. c: kiểu đoạn, sau đoạn đầu dùng c.rest
    // c.keep: vẫn giữ đoạn đầu dù trống (mục danh sách chỉ có danh sách con thì vẫn cần dấu đầu dòng)
    function flow(n, c, f, depth, ordDepth) {
      const out = [];
      let runs = '', brs = 0, first = true;
      const flush = force => {
        if (!runs && !force) { brs = 0; return; }
        out.push(P(first ? c : c.rest || c, runs));   // <br> ở cuối đoạn chỉ để giữ dòng trong trình soạn thảo, bỏ đi
        runs = ''; brs = 0; first = false;
      };
      const add = r => { while (brs) { runs += '<w:r><w:br/></w:r>'; brs--; } runs += r; };
      const inline = (k, f2) => {
        if (k.nodeType === 3) {
          if (!k.data.replace(/\u200b/g, '')) return;
          if (!runs && !brs && /^\s*$/.test(k.data) && k.data.includes('\n') && !/^PRE$/.test(n.tagName)) return;   // xuống dòng giữa các thẻ
          add(text(k.data, f2));
          return;
        }
        if (k.nodeType !== 1) return;
        const t = k.tagName;
        if (t === 'BR') { brs++; return; }
        if (t === 'IMG') { const p = pics.get(k); if (p) add(drawing(p)); return; }
        if (BLOCK.test(t)) { flush(first && c.keep); out.push(...block(k, f2, depth, ordDepth, c)); first = false; return; }
        if (t === 'A') {
          const h = k.getAttribute('href') || '';
          if (k.classList.contains('pagelink')) { add(text(k.textContent, { ...f2, b: 1 })); return; }
          if (/^(https?:|mailto:)/i.test(h)) {
            const keep = runs; const had = brs; brs = 0; runs = '';
            k.childNodes.forEach(z => inline(z, format(k, { ...f2, link: 1 })));
            const inner = runs; runs = keep; brs = had;
            if (inner) add(`<w:hyperlink r:id="${rel('hyperlink', h, true)}">${inner}</w:hyperlink>`);
            return;
          }
        }
        k.childNodes.forEach(z => inline(z, format(k, f2)));
      };
      if (c.lead) { runs = c.lead; }
      n.childNodes.forEach(k => inline(k, f));
      flush(first);
      return out;
    }
    function list(L, f, depth, ordDepth) {
      const ol = L.tagName === 'OL', todo = L.classList.contains('todo'), lvl = Math.min(8, depth), left = 425 * (lvl + 1), out = [];
      let num = 0;
      if (!todo) { nums.push({ abs: ol ? ordDepth % 3 : 3, lvl, start: parseInt(L.getAttribute('start')) || 1 }); num = nums.length; }
      const ind = `<w:ind w:left="${left}"/>`, sp = '<w:spacing w:after="40"/>';
      for (const li of L.children) {
        if (li.tagName !== 'LI') { out.push(...block(li, f, depth + 1, ordDepth + (ol ? 1 : 0), {})); continue; }
        const done = todo && li.classList.contains('done'), base = { sp, jc: jc(li), keep: 1, rest: { sp, ind } };
        const box = done ? '1' : '0';
        const c = todo ? { ...base, ind: `<w:ind w:left="${left}" w:hanging="425"/>`, lead: `<w:sdt><w:sdtPr><w:rPr><w:rFonts w:ascii="Segoe UI Symbol" w:hAnsi="Segoe UI Symbol" w:eastAsia="Segoe UI Symbol" w:cs="Segoe UI Symbol"/></w:rPr><w14:checkbox><w14:checked w14:val="${box}"/><w14:checkedState w14:val="2611" w14:font="Segoe UI Symbol"/><w14:uncheckedState w14:val="2610" w14:font="Segoe UI Symbol"/></w14:checkbox></w:sdtPr><w:sdtContent><w:r><w:rPr><w:rFonts w:ascii="Segoe UI Symbol" w:hAnsi="Segoe UI Symbol" w:eastAsia="Segoe UI Symbol" w:cs="Segoe UI Symbol"/></w:rPr><w:t>${done ? '☑' : '☐'}</w:t></w:r></w:sdtContent></w:sdt><w:r><w:tab/></w:r>` }
          : { ...base, num, lvl };
        out.push(...flow(li, c, done ? { ...f, s: 1, color: GREY } : f, depth + 1, ordDepth + (ol ? 1 : 0)));
      }
      return out;
    }
    function table(T, f) {
      const rows = [...T.querySelectorAll('tr')].filter(r => r.closest('table') === T), grid = [];
      const span = (d, a) => Math.min(50, Math.max(1, parseInt(d.getAttribute(a)) || 1));
      rows.forEach((r, i) => {
        grid[i] = grid[i] || [];
        let k = 0;
        for (const d of r.children) {
          while (grid[i][k]) k++;
          const cs = span(d, 'colspan'), rs = Math.min(rows.length - i, span(d, 'rowspan'));
          for (let a = 0; a < rs; a++) { grid[i + a] = grid[i + a] || []; for (let b = 0; b < cs; b++) grid[i + a][k + b] = { d, cs, top: a === 0, first: b === 0, rs }; }
          k += cs;
        }
      });
      const cols = Math.max(0, ...grid.map(g => g.length));
      if (!cols) return [];
      const seen = rows[0] ? [...rows[0].children].map(d => d.getBoundingClientRect().width) : [];
      const even = !seen.length || seen.length !== cols || seen.some(v => !v), sum = seen.reduce((a, b) => a + b, 0);
      const W = Array.from({ length: cols }, (_, i) => Math.round(even ? PAGE_W / cols : PAGE_W * seen[i] / sum));
      const bd = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="BFBFBF"/>`).join('');
      const body = grid.map((g, i) => {
        let s = '';
        for (let k = 0; k < cols; k++) {
          const q = g[k];
          if (!q) { s += `<w:tc><w:tcPr><w:tcW w:w="${W[k]}" w:type="dxa"/></w:tcPr><w:p/></w:tc>`; continue; }
          if (!q.first) continue;
          const w = W.slice(k, k + q.cs).reduce((a, b) => a + b, 0), th = q.d.tagName === 'TH';
          const inner = q.top ? flow(q.d, { sp: '<w:spacing w:before="40" w:after="40"/>', jc: jc(q.d) }, format(q.d, { ...f, bg: '' }), 0, 0) : ['<w:p/>'];
          if (inner.at(-1).startsWith('<w:tbl>')) inner.push('<w:p/>');   // ô bảng phải kết thúc bằng một đoạn văn
          s += `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${q.cs > 1 ? `<w:gridSpan w:val="${q.cs}"/>` : ''}${q.rs > 1 ? `<w:vMerge${q.top ? ' w:val="restart"' : ''}/>` : ''}${th ? '<w:shd w:val="clear" w:color="auto" w:fill="F2F2F5"/>' : ''}</w:tcPr>${inner.join('')}</w:tc>`;
        }
        const h = i === 0 && [...rows[0].children].every(d => d.tagName === 'TH');
        return `<w:tr><w:trPr><w:cantSplit/>${h ? '<w:tblHeader/>' : ''}</w:trPr>${s}</w:tr>`;
      }).join('');
      return [`<w:tbl><w:tblPr><w:tblW w:w="${PAGE_W}" w:type="dxa"/><w:tblBorders>${bd}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${W.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${body}</w:tbl>`, '<w:p><w:pPr><w:spacing w:after="0" w:line="120" w:lineRule="exact"/></w:pPr></w:p>'];
    }
    // Tiêu đề có dấu trang để khối Mục lục nhảy tới được
    const heads = [...root.querySelectorAll('h1,h2,h3')].filter(h => h.textContent.trim());
    function toc(n) {
      const a = [...n.querySelectorAll('a')];
      if (!a.length) return [];
      const fld = t => `<w:r><w:fldChar w:fldCharType="${t}"/></w:r>`;
      return a.map((k, i) => P({ style: 'TOC' + (/^l([1-3])$/.exec(k.classList[0])?.[1] || 1) },
        (i ? '' : fld('begin') + '<w:r><w:instrText xml:space="preserve"> TOC \\o "1-3" \\h \\z \\u </w:instrText></w:r>' + fld('separate')) +
        (a.length === heads.length ? `<w:hyperlink w:anchor="_Toc${1000 + i}">${text(k.textContent, {})}</w:hyperlink>` : text(k.textContent, {})) + (i === a.length - 1 ? fld('end') : '')));
    }
    function block(n, f, depth = 0, ordDepth = 0, parent = {}) {
      const t = n.tagName, f2 = format(n, f);
      if (n.classList.contains('tocblk')) return toc(n);
      if (t === 'UL' || t === 'OL') return list(n, f2, depth, ordDepth);
      if (t === 'TABLE') return table(n, f2);
      if (t === 'HR') return [P({ bdr: '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="BFBFBF"/></w:pBdr>', sp: '<w:spacing w:after="160"/>' }, '')];
      const c = { ind: parent.rest?.ind, jc: jc(n) || parent.jc, style: parent.style };
      if (/^H[1-6]$/.test(t)) {
        c.style = 'Heading' + Math.min(3, +t[1]);
        const i = heads.indexOf(n), out = flow(n, c, f2, depth, ordDepth);
        if (i >= 0) out[0] = out[0].replace('</w:pPr>', `</w:pPr><w:bookmarkStart w:id="${i}" w:name="_Toc${1000 + i}"/>`).replace(/<\/w:p>$/, `<w:bookmarkEnd w:id="${i}"/></w:p>`);
        return out;
      }
      if (t === 'BLOCKQUOTE') c.style = 'Quote1';
      if (t === 'PRE') { c.style = 'Code1'; delete f2.code; }
      const out = flow(n, c, f2, depth, ordDepth);
      if (t === 'PRE') out.push(out.pop().replace(/<w:br\/><\/w:r><\/w:p>$/, '</w:r></w:p>'));   // dòng trống cuối khối code
      return out;
    }
    const body = [];
    if (title) body.push(P({ style: 'Title' }, text(title, {})));
    for (const n of root.childNodes) {
      if (n.nodeType === 3) { if (n.data.trim()) body.push(P({}, text(n.data.trim(), {}))); }
      else if (n.nodeType === 1) {
        if (BLOCK.test(n.tagName)) body.push(...block(n, {}));
        else { const d = document.createElement('p'); d.append(n.cloneNode(true)); body.push(...flow(d, {}, {}, 0, 0)); }
      }
    }
    if (!body.length) body.push('<w:p/>');
    const doc = `${HEAD}<w:document ${NS}><w:body>${body.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const ct = 'application/vnd.openxmlformats-officedocument.wordprocessingml.', now = new Date().toISOString().slice(0, 19) + 'Z';
    return zip([
      ['[Content_Types].xml', `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="gif" ContentType="image/gif"/><Override PartName="/word/document.xml" ContentType="${ct}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${ct}styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${ct}numbering+xml"/><Override PartName="/word/settings.xml" ContentType="${ct}settings+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`],
      ['_rels/.rels', `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
      ['docProps/core.xml', `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${x(title)}</dc:title><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created></cp:coreProperties>`],
      ['word/document.xml', doc],
      ['word/styles.xml', styles(lang)],
      ['word/numbering.xml', numbering(nums)],
      ['word/settings.xml', `${HEAD}<w:settings ${NS}><w:defaultTabStop w:val="720"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`],
      ['word/_rels/document.xml.rels', `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`],
      ...media
    ]);
  }
  return { toDataUrl: async (root, o) => readBlob(await build(root, o)) };
})();
