const { app, BrowserWindow, ipcMain, dialog, shell, clipboard, nativeImage, Menu, protocol, screen, session } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const APP = path.join(__dirname, '..');   // thư mục gốc của app: electron/ (chạy nền), src/ (giao diện), build/ (icon)

// Dữ liệu ở %APPDATA%\agnote\data: pages/<id>.json (thông tin trang) + <id>.html (nội dung ghi chú),
// tasks.json, settings.json. Nằm ngoài thư mục cài đặt nên gỡ / cài lại / cập nhật app không mất dữ liệu.
// Bản cũ lưu ở thư mục data cạnh mã nguồn: lần đầu chạy bản mới thì chép sang (giữ nguyên bản cũ làm dự phòng).
const LEGACY = path.join(APP, 'data');
const ROOT = process.env.AGNOTE_DATA || path.join(app.getPath('userData'), 'data');
if (!process.env.AGNOTE_DATA && !fs.existsSync(ROOT) && fs.existsSync(LEGACY)) {
  try { fs.cpSync(LEGACY, ROOT, { recursive: true }); } catch (e) { console.error('Không chép được dữ liệu cũ:', e); }
}
const PAGES = path.join(ROOT, 'pages');
const SETTINGS = path.join(ROOT, 'settings.json');
const BOUNDS = path.join(ROOT, 'window.json');
const TASKS = path.join(ROOT, 'tasks.json');
const CONTENT = { text: '.html', board: '.board.json' };
// Ảnh trong ghi chú / bảng vẽ: mỗi ảnh một file trong data/assets (tên = mã băm nội dung, ảnh trùng chỉ lưu 1 lần).
// Trang chỉ giữ đường dẫn ngắn agnote://asset/<tên> thay vì cả chuỗi base64 → file trang nhỏ, mở / lưu nhanh.
const ASSETS = path.join(ROOT, 'assets');
const MIME = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' };
fs.mkdirSync(PAGES, { recursive: true });
fs.mkdirSync(ASSETS, { recursive: true });
protocol.registerSchemesAsPrivileged([{ scheme: 'agnote', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);

const safe = id => (/^[a-z0-9-]+$/i.test(String(id)) ? String(id) : null);
const file = (id, ext) => path.join(PAGES, id + ext);
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
function writeAtomic(f, data) {
  const t = f + '.tmp';
  fs.writeFileSync(t, data);
  fs.renameSync(t, f);
}

const onlyOne = app.requestSingleInstanceLock();
if (!onlyOne) app.quit();
app.setAppUserModelId('agnote');
let win;

function createWindow() {
  const b = { width: 1280, height: 820, ...readJson(BOUNDS, {}) };
  // Lần trước để app ở màn hình phụ, giờ đã rút ra → bỏ vị trí cũ, mở lại ở màn hình chính
  if (b.x !== undefined && !screen.getAllDisplays().some(({ workArea: d }) => b.x < d.x + d.width - 80 && b.x + b.width > d.x + 80 && b.y >= d.y - 20 && b.y < d.y + d.height - 40)) delete b.x, delete b.y;
  const icon = app.isPackaged ? path.join(path.dirname(process.execPath), 'logo-lines.ico') : path.join(APP, 'build', 'logo.ico');
  // Lần đầu (chưa có hồ sơ) app mở bằng màn hình chào nền xám sáng → cửa sổ và thanh tiêu đề cùng tông từ đầu, khỏi chớp tối
  const first = !readJson(SETTINGS, {}).profile;
  win = new BrowserWindow({
    x: b.x, y: b.y, width: b.width, height: b.height,
    minWidth: 780, minHeight: 520,
    title: 'agnote',
    icon: fs.existsSync(icon) ? icon : undefined,
    backgroundColor: first ? '#f0f0f2' : '#1d1726',
    titleBarStyle: 'hidden',
    titleBarOverlay: first ? { color: '#00000000', symbolColor: '#2c2c2e', height: 40 } : { color: '#fdfcfe', symbolColor: '#3b2f4d', height: 40 },
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });
  if (b.max) win.maximize();
  // Để ghim vào taskbar từ cửa sổ đang chạy mở lại đúng agnote (không phải Electron trống)
  // Bản cài đặt: icon nằm cạnh agnote.exe (tên riêng để Windows không lấy icon cũ đã lưu đệm, xem build/installer.nsh); bản chạy từ mã nguồn: electron.exe + thư mục app
  if (process.platform === 'win32') win.setAppDetails({
    appId: 'agnote',
    appIconPath: icon,
    relaunchCommand: app.isPackaged ? `"${process.execPath}"` : `"${process.execPath}" "${APP}"`,
    relaunchDisplayName: 'agnote'
  });
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(APP, 'src', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^(https?:|mailto:)/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', e => e.preventDefault());

  // Lưu nốt trang đang mở trước khi đóng cửa sổ
  let allowClose = false;
  win.on('close', e => {
    try { fs.writeFileSync(BOUNDS, JSON.stringify({ ...win.getNormalBounds(), max: win.isMaximized() })); } catch {}
    if (allowClose) return;
    e.preventDefault();
    win.webContents.send('flush');
    setTimeout(() => { allowClose = true; win.close(); }, 3000);
  });
  ipcMain.once('flushed', () => { allowClose = true; win.close(); });
}

app.on('second-instance', () => {
  if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
});
app.whenReady().then(() => {
  if (!onlyOne) return;
  Menu.setApplicationMenu(null);
  // App không dùng camera, micro, vị trí, thông báo… → từ chối hết
  session.defaultSession.setPermissionRequestHandler((wc, p, cb) => cb(false));
  session.defaultSession.setPermissionCheckHandler(() => false);
  protocol.handle('agnote', req => {
    const u = new URL(req.url), name = decodeURIComponent(u.pathname.replace(/^\//, ''));
    const ext = (name.match(/^[a-f0-9]{8,64}\.(png|jpg|webp|gif)$/) || [])[1];
    if (u.hostname !== 'asset' || !ext) return new Response('bad', { status: 400 });
    try {
      return new Response(fs.readFileSync(path.join(ASSETS, name)), { headers: { 'content-type': MIME[ext], 'access-control-allow-origin': '*', 'cache-control': 'max-age=31536000, immutable' } });
    } catch { return new Response('missing', { status: 404 }); }
  });
  findUnusedAssets();   // trước khi mở cửa sổ: lúc này chưa có trang nào đang sửa dở
  createWindow();
  initUpdater();
  setTimeout(trashUnusedAssets, 4000);
});

// ---------- Dọn ảnh không còn trang nào dùng (trang đã xóa, ảnh đã gỡ khỏi ghi chú) ----------
// Chỉ tìm lúc mở app, vì trong lúc dùng thì ảnh vừa gỡ vẫn có thể quay lại bằng Ctrl+Z.
// Ảnh được đưa vào Thùng rác giống trang bị xóa, lỡ cần vẫn lấy lại được.
const unused = new Set();
let trashing = null;
function findUnusedAssets() {
  try {
    const names = fs.readdirSync(ASSETS).filter(f => /^[a-f0-9]{32}\.(png|jpg|webp|gif)$/.test(f));
    if (!names.length) return;
    const used = new Set();
    // Đọc mọi file trong pages; một file đọc lỗi là bỏ cả lượt dọn, thà để thừa còn hơn xóa nhầm
    for (const f of fs.readdirSync(PAGES)) for (const m of fs.readFileSync(path.join(PAGES, f), 'utf8').matchAll(/[a-f0-9]{32}\.(?:png|jpg|webp|gif)/g)) used.add(m[0]);
    names.forEach(n => used.has(n) || unused.add(n));
  } catch { unused.clear(); }
}
async function trashUnusedAssets() {
  for (const n of [...unused]) {
    if (!unused.delete(n)) continue;      // vừa được dán lại trong lúc chờ
    trashing = shell.trashItem(path.join(ASSETS, n)).catch(() => {});
    await trashing;
  }
  trashing = null;
}

// ---------- Bản mới: chỉ báo, người dùng bấm mới tải và cài (kiểu Notion) ----------
// Chỉ chạy ở bản cài đặt. File cập nhật đặt ở Releases của repo khai báo trong package.json → build.publish.
let updater = null, updState = { state: 'idle' };
function initUpdater() {
  if (!app.isPackaged) return;
  try { ({ autoUpdater: updater } = require('electron-updater')); } catch { return; }
  updater.autoDownload = false;           // không tự tải: chờ người dùng bấm "Cập nhật ngay"
  updater.allowPrerelease = false;        // bản thử (1.1.0-beta.1) cũng chỉ nhận bản chính thức
  updater.autoInstallOnAppQuit = false;   // không tự cài khi tắt app
  const send = s => { updState = s; if (win && !win.isDestroyed()) win.webContents.send('update', s); };
  updater.on('update-available', i => {
    if (['downloading', 'ready'].includes(updState.state) && updState.version === i.version) return;   // đang tải / đã tải bản này rồi
    send({ state: 'available', version: i.version });
  });
  updater.on('download-progress', p => send({ state: 'downloading', version: updState.version, percent: Math.round(p.percent) }));
  updater.on('update-downloaded', i => send({ state: 'ready', version: i.version }));
  updater.on('error', e => { if (updState.state === 'downloading') send({ state: 'error', version: updState.version, message: String(e?.message || e) }); });
  const check = () => updater.checkForUpdates().catch(() => {});
  setTimeout(check, 8000);                // lúc mở app, rồi cứ 6 tiếng kiểm tra lại
  setInterval(check, 6 * 3600e3);
}
ipcMain.handle('appVersion', () => ({ version: app.getVersion(), packaged: app.isPackaged }));
ipcMain.handle('updateState', () => updState);
ipcMain.handle('updateCheck', async () => {
  if (!updater) return { state: 'dev' };
  try {
    const r = await updater.checkForUpdates();
    const v = r?.updateInfo?.version;
    return v && r.isUpdateAvailable !== false && v !== app.getVersion() ? updState : { state: 'latest' };
  } catch (e) { return { state: 'fail', message: String(e?.message || e) }; }
});
ipcMain.handle('updateDownload', () => {
  if (!updater) return;
  updState = { state: 'downloading', version: updState.version, percent: 0 };
  updater.downloadUpdate().catch(() => {});
});
// Cài im lặng vào đúng chỗ cũ rồi tự mở lại app (trang đang mở đã được lưu trước khi gọi)
ipcMain.handle('updateInstall', () => { if (updater) setImmediate(() => updater.quitAndInstall(true, true)); });
app.on('window-all-closed', () => app.quit());

ipcMain.handle('list', () =>
  fs.readdirSync(PAGES).filter(f => f.endsWith('.json') && !f.endsWith('.board.json'))
    .map(f => readJson(path.join(PAGES, f), null)).filter(Boolean)
);

ipcMain.handle('load', (e, id) => {
  id = safe(id);
  if (!id) throw new Error('bad id');
  const meta = readJson(file(id, '.json'), null);
  if (!meta) throw new Error('missing page');
  const f = file(id, CONTENT[meta.type] || '.html');
  return { meta, content: fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '' };
});

// content === undefined: chỉ lưu thông tin trang (đổi tên, di chuyển, ghim)
ipcMain.handle('save', (e, meta, content) => {
  const id = safe(meta && meta.id);
  if (!id) throw new Error('bad id');
  if (content !== undefined) writeAtomic(file(id, CONTENT[meta.type] || '.html'), String(content));
  writeAtomic(file(id, '.json'), JSON.stringify(meta));
  return true;
});

ipcMain.handle('remove', async (e, ids) => {
  for (const raw of [].concat(ids)) {
    const id = safe(raw);
    if (!id) continue;
    for (const ext of ['.json', ...Object.values(CONTENT)]) {
      const f = file(id, ext);
      if (!fs.existsSync(f)) continue;
      try { await shell.trashItem(f); } catch { fs.unlinkSync(f); }
    }
  }
  return true;
});

ipcMain.handle('getTasks', () => readJson(TASKS, []));
ipcMain.handle('setTasks', (e, list) => {
  if (!Array.isArray(list)) return false;
  writeAtomic(TASKS, JSON.stringify(list));
  return true;
});

ipcMain.handle('getSettings', () => readJson(SETTINGS, {}));
ipcMain.handle('setSettings', (e, patch) => {
  const s = { ...readJson(SETTINGS, {}), ...patch };
  writeAtomic(SETTINGS, JSON.stringify(s, null, 2));
  return s;
});

ipcMain.handle('setTitleBar', (e, { color, symbolColor, back }) => {
  try { win.setTitleBarOverlay({ color, symbolColor, height: 40 }); } catch {}
  try { win.setBackgroundColor(back || color); } catch {}
});

const cleanName = n => String(n || 'agnote').replace(/[\\/:*?"<>|]/g, '_').trim().slice(0, 120) || 'agnote';
const FILTERS = {
  pdf: [{ name: 'PDF', extensions: ['pdf'] }],
  html: [{ name: 'Trang web', extensions: ['html'] }],
  txt: [{ name: 'Văn bản', extensions: ['txt'] }],
  md: [{ name: 'Markdown', extensions: ['md'] }],
  png: [{ name: 'Ảnh PNG', extensions: ['png'] }],
  svg: [{ name: 'Ảnh vector SVG', extensions: ['svg'] }]
};

ipcMain.handle('export', async (e, { name, ext, data, label }) => {
  const r = await dialog.showSaveDialog(win, {
    defaultPath: path.join(app.getPath('documents'), cleanName(name) + '.' + ext),
    filters: label ? [{ name: label, extensions: [ext] }] : FILTERS[ext]
  });
  if (r.canceled || !r.filePath) return false;
  if (ext === 'pdf') {
    // data là trang HTML hoàn chỉnh: mở ẩn rồi in ra PDF
    const tmp = path.join(app.getPath('temp'), `agnote-${Date.now()}.html`);
    fs.writeFileSync(tmp, String(data));
    const w = new BrowserWindow({ show: false, webPreferences: { javascript: false } });
    try {
      await w.loadFile(tmp);
      const pdf = await w.webContents.printToPDF({ printBackground: true, pageSize: 'A4' });
      fs.writeFileSync(r.filePath, pdf);
    } finally {
      w.destroy();
      fs.unlink(tmp, () => {});
    }
  } else {
    const s = String(data);
    fs.writeFileSync(r.filePath, s.startsWith('data:') ? Buffer.from(s.split(',')[1], 'base64') : s);
  }
  return r.filePath;
});

ipcMain.handle('copyImage', (e, dataUrl) => {
  clipboard.writeImage(nativeImage.createFromDataURL(dataUrl));
  return true;
});

// Mở liên kết trong ghi chú bằng trình duyệt mặc định. Chỉ nhận web và email, không mở file / chương trình
ipcMain.handle('openLink', async (e, url) => {
  if (!/^(https?:|mailto:)/i.test(String(url))) return false;
  await shell.openExternal(String(url));
  return true;
});
ipcMain.handle('openDir', () => shell.openPath(PAGES));
// Nhận ảnh dạng data URL, lưu thành file, trả về đường dẫn agnote://asset/...
ipcMain.handle('saveAsset', async (e, dataUrl) => {
  const m = /^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/s.exec(String(dataUrl));
  if (!m) throw new Error('bad image');
  const ext = m[1] === 'jpeg' ? 'jpg' : m[1], buf = Buffer.from(m[2], 'base64');
  const name = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 32) + '.' + ext;
  const f = path.join(ASSETS, name);
  unused.delete(name);   // ảnh đang chờ dọn mà được dán lại → giữ
  await trashing;
  if (!fs.existsSync(f)) writeAtomic(f, buf);
  return 'agnote://asset/' + name;
});
// Tải lại cửa sổ (dùng khi đổi ngôn ngữ; will-navigate đang chặn location.reload)
ipcMain.handle('reload', e => e.sender.reload());
