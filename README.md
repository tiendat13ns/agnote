<div align="center">

<img src="logo.png" alt="Logo agnote" width="128">

# agnote

**Ghi chú, bảng vẽ và việc cần làm, gọn trong một ứng dụng Windows.**<br>
Chạy offline, không cần tài khoản, dữ liệu nằm ngay trên máy bạn.

[![Phiên bản](https://img.shields.io/github/v/release/tiendat13ns/agnote?label=phi%C3%AAn%20b%E1%BA%A3n&color=7c3aed)](https://github.com/tiendat13ns/agnote/releases/latest) [![Lượt tải](https://img.shields.io/github/downloads/tiendat13ns/agnote/total?label=l%C6%B0%E1%BB%A3t%20t%E1%BA%A3i&color=d946ef)](https://github.com/tiendat13ns/agnote/releases) ![Windows x64](https://img.shields.io/badge/Windows-x64-2563eb) ![Electron](https://img.shields.io/badge/Electron-45-47848f?logo=electron&logoColor=white)

[**Tải về**](https://github.com/tiendat13ns/agnote/releases/latest) · [Tính năng](#tính-năng) · [Có gì mới](https://github.com/tiendat13ns/agnote/releases) · [Phím tắt](#phím-tắt) · [Dành cho lập trình viên](#dành-cho-lập-trình-viên)

<img src="docs/lich-thang.png" alt="Lịch tháng của agnote, có ngày âm và việc cần làm trong từng ô" width="880">

</div>

## Tính năng

### Ghi chú

Soạn thảo quen tay như Word: tiêu đề, danh sách, checklist, bảng, ảnh, tô màu, liên kết. Gõ `/` để chèn nhanh. Trang lồng trong trang, có mục lục bên phải. Xuất ra PDF, HTML, Markdown hoặc TXT.

<img src="docs/ghi-chu.png" alt="Trang ghi chú với tiêu đề, danh sách và checklist" width="880">

### Bảng vẽ

Bảng trắng không giới hạn để vẽ tay, dựng sơ đồ, dán giấy note và ảnh. Mũi tên tự dính vào hình và đi theo khi bạn di chuyển. Xuất ra PNG hoặc SVG.

<img src="docs/bang-ve.png" alt="Bảng vẽ với sơ đồ và giấy note" width="880">

### Việc cần làm

Xem theo ngày, tuần hoặc lưới tháng, kèm **âm lịch Việt Nam** và ngày lễ. Gõ `14:00 Họp nhóm` là app tự hiểu giờ. Bấm vào việc để tick, kéo sang ngày khác để dời. Việc chưa xong từ hôm trước được nhắc lại ở trang Hôm nay.

<img src="docs/hom-nay.png" alt="Trang Hôm nay ở giao diện tối, có phần nhắc việc chưa xong từ trước" width="880">

### Hai trang cạnh nhau

Mở hai trang cùng lúc, ghi chú hay bảng vẽ đều được: giữ <kbd>Alt</kbd> rồi bấm vào trang ở thanh bên, hoặc chọn **Mở bên cạnh** trong menu chuột phải. Kéo vạch ở giữa để chỉnh độ rộng.

<img src="docs/hai-trang.png" alt="Ghi chú và bảng vẽ mở cạnh nhau trên nền gradient" width="880">

### Và còn

- Giao diện sáng, tối hoặc theo Windows, chế độ dịu mắt, tự chọn màu nhấn, bật nền gradient nếu thích.
- 4 ngôn ngữ: Tiếng Việt, English, Español, 日本語.
- Tự lưu khi gõ hay vẽ.
- Báo khi có bản mới, bạn bấm thì app mới cập nhật.

## Cài đặt

1. Tải file `agnote-Setup-<phiên bản>.exe` ở trang [Releases](https://github.com/tiendat13ns/agnote/releases/latest).
2. Mở file và làm theo hướng dẫn.

> [!NOTE]
> Bộ cài chưa có chữ ký số nên Windows SmartScreen có thể cảnh báo. Bấm **More info → Run anyway** để tiếp tục.

## Dữ liệu của bạn

Ghi chú, bảng vẽ, việc cần làm và ảnh được lưu thành file trong `%APPDATA%\agnote\data`. Không có gì được tải lên mạng; app chỉ kết nối tới GitHub để kiểm tra và tải bản mới.

- **Sao lưu:** chép thư mục `data` sang nơi khác.
- **Gỡ, cài lại hoặc cập nhật app:** dữ liệu vẫn còn nguyên.

## Phím tắt

| Phím | Việc |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>N</kbd> | Trang ghi chú mới |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd> | Trang vẽ mới |
| <kbd>Ctrl</kbd>+<kbd>T</kbd> | Việc cần làm |
| <kbd>Ctrl</kbd>+<kbd>P</kbd> | Tìm trang |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>E</kbd> | Xuất file |
| <kbd>Ctrl</kbd>+<kbd>&#92;</kbd> | Ẩn / hiện thanh bên |
| <kbd>F1</kbd> | Hướng dẫn đầy đủ và mọi phím tắt |

## Dành cho lập trình viên

agnote viết bằng Electron và JavaScript thuần, không dùng framework giao diện. Cần có [Node.js](https://nodejs.org) và Git.

```bash
git clone https://github.com/tiendat13ns/agnote.git
cd agnote
npm install
npm start
```

| Lệnh | Việc |
|---|---|
| `npm start` | Chạy app từ mã nguồn |
| `npm run dist` | Tạo bộ cài trong `dist/` |
| `npm run release` | Tạo bộ cài và đăng lên Releases (cần biến môi trường `GH_TOKEN`) |

Bản chạy từ mã nguồn dùng chung dữ liệu với bản đã cài. Đặt biến môi trường `AGNOTE_DATA` để dùng một thư mục dữ liệu khác khi thử nghiệm.

<details>
<summary><b>Cấu trúc mã nguồn</b></summary>

| File | Vai trò |
|---|---|
| `main.js`, `preload.js` | Cửa sổ, đọc ghi file, cập nhật, cầu nối với giao diện |
| `app.js` | Thanh bên, trang, tìm kiếm, xuất file |
| `editor.js` | Trình soạn thảo ghi chú |
| `board.js` | Bảng vẽ |
| `tasks.js`, `lunar.js` | Việc cần làm và âm lịch |
| `theme.js`, `motion.js`, `style.css` | Màu sắc, chuyển động, giao diện |
| `profile.js`, `tour.js`, `help.js` | Màn hình chào, gợi ý cho người mới, cài đặt, hướng dẫn F1 |
| `changelog.js` | Nội dung mục "Có gì mới" trong app |
| `i18n.js`, `lang/` | Đa ngôn ngữ |

</details>

<details>
<summary><b>Thêm hoặc sửa bản dịch</b></summary>

Tiếng Việt là ngôn ngữ gốc: mọi chữ hiển thị được viết dạng `_t('chuỗi tiếng Việt')`. Bản dịch nằm trong `lang/en.js`, `lang/es.js` và `lang/ja.js`. Chuỗi nào chưa dịch sẽ hiện tiếng Việt.

</details>

<details>
<summary><b>Phát hành bản mới</b></summary>

1. Tăng `version` trong `package.json` và thêm mục cùng số phiên bản lên đầu `changelog.js` (đủ 4 ngôn ngữ).
2. Chạy `npm run dist`.
3. Tạo Release với tag `v<phiên bản>` và đính kèm 3 file trong `dist/`: `agnote-Setup-<phiên bản>.exe`, file `.blockmap` cùng tên, và `latest.yml`.

App đã cài sẽ tự thấy bản mới và hiện thẻ báo ở thanh bên.

</details>

## Giấy phép

Mã nguồn agnote phát hành theo [giấy phép MIT](LICENSE), trừ `lunar.js`.

Phần đổi âm lịch trong `lunar.js` viết theo thuật toán và mã của **Hồ Ngọc Đức**. Phần này không thuộc giấy phép MIT của agnote; ai muốn dùng lại, nhất là cho mục đích thương mại, cần theo điều kiện của tác giả gốc.
