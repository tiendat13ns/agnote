# agnote

Ứng dụng desktop gom ghi chú, bảng vẽ và việc cần làm vào một chỗ (Electron, Windows).

- **Ghi chú**: soạn thảo kiểu Word (gạch đầu dòng, Tab/Shift+Tab, căn lề Ctrl+L/E/R/J), menu `/` để chèn, bảng, ảnh, trang lồng nhau, xuất PDF/HTML/Markdown/TXT.
- **Bảng vẽ**: vẽ tay, hình khối, mũi tên nối, giấy note, ảnh; xuất PNG/SVG.
- **Việc cần làm**: danh sách theo ngày / tuần / tháng, lịch có âm lịch Việt Nam.
- Giao diện sáng / tối / theo Windows, chế độ dịu mắt, đổi màu nhấn.
- Màn hình chào lần đầu (nhập tên, chọn giao diện), hồ sơ có ảnh đại diện, hộp Cài đặt (Ctrl+,).
- 4 ngôn ngữ: Tiếng Việt, English, Español, 日本語 (đổi ở nút **Giao diện**).

## Thêm / sửa bản dịch

Tiếng Việt là ngôn ngữ gốc trong code: mọi chữ hiển thị viết dạng `_t('chuỗi tiếng Việt')`. Bản dịch nằm trong `lang/en.js`, `lang/es.js`, `lang/ja.js` (bảng chữ, hướng dẫn sử dụng, trang chào mừng). Chuỗi chưa dịch sẽ hiện tiếng Việt.

## Chạy thử

```bash
npm install
npm start
```

Dữ liệu được lưu trong `%APPDATA%\agnote\data` (bản cũ lưu ở `data/` cạnh mã nguồn sẽ tự được chép sang lần đầu chạy). Biến môi trường `AGNOTE_DATA` đổi được chỗ lưu.

## Đóng gói file cài đặt (Windows)

```bash
npm run dist
```

Ra file `dist/agnote-Setup-<phiên bản>.exe`. Gửi file này cho người khác, mở lên là cài (chưa ký số nên Windows SmartScreen có thể cảnh báo: bấm **More info → Run anyway**).

Hướng dẫn sử dụng đầy đủ có ngay trong app: nút **Hướng dẫn sử dụng** ở thanh bên hoặc phím **F1**.

## Phát hành bản mới (báo cập nhật trong app)

App đã cài sẽ tự kiểm tra bản mới ở Releases của repo `tiendat13ns/agnote` và hiện thẻ "Có bản mới" ở chân thanh bên; người dùng bấm **Cập nhật ngay** → **Khởi động lại để cập nhật**.

1. Tăng `version` trong `package.json` (vd. 1.0.0 → 1.0.1).
2. Đặt token GitHub có quyền ghi repo `agnote` vào biến `GH_TOKEN`, rồi chạy:

```bash
npm run release
```

Lệnh này build và đăng `agnote-Setup-<version>.exe`, `.blockmap`, `latest.yml` lên Releases. (Không có token thì tự tạo Release `v<version>` trên GitHub và tải 3 file đó trong `dist/` lên.) Chỉ bản cài từ khi có tính năng này trở đi mới nhận được thông báo.

## Ghi công

Thuật toán đổi âm lịch (`lunar.js`) dựa trên công trình của Hồ Ngọc Đức.
