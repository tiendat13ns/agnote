# agnote

Ứng dụng desktop gom ghi chú, bảng vẽ và việc cần làm vào một chỗ (Electron, Windows).

- **Ghi chú**: soạn thảo kiểu Word (gạch đầu dòng, Tab/Shift+Tab, căn lề Ctrl+L/E/R/J), menu `/` để chèn, bảng, ảnh, trang lồng nhau, xuất PDF/HTML/Markdown/TXT.
- **Bảng vẽ**: vẽ tay, hình khối, mũi tên nối, giấy note, ảnh; xuất PNG/SVG.
- **Việc cần làm**: danh sách theo ngày / tuần / tháng, lịch có âm lịch Việt Nam.
- Giao diện sáng / tối / theo Windows, chế độ dịu mắt, đổi màu nhấn.

## Chạy thử

```bash
npm install
npm start
```

Dữ liệu được lưu trong thư mục `data/` cạnh app (không đưa lên git).

Hướng dẫn sử dụng đầy đủ có ngay trong app: nút **Hướng dẫn sử dụng** ở thanh bên hoặc phím **F1**.

## Ghi công

Thuật toán đổi âm lịch (`lunar.js`) dựa trên công trình của Hồ Ngọc Đức.
