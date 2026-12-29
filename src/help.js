// Nội dung "Hướng dẫn sử dụng" (mở bằng nút ở thanh bên hoặc phím F1)
I18N_HELP.vi = [
  {
    id: 'start', t: 'Bắt đầu', html: `
<p>agnote có 3 phần, đều nằm ở thanh bên trái:</p>
<ul>
  <li><b>Trang ghi chú</b>: soạn thảo kiểu Word, có tiêu đề, danh sách, bảng, ảnh. Tạo bằng nút <b>Trang mới</b> hoặc <kbd>Ctrl</kbd>+<kbd>N</kbd>.</li>
  <li><b>Trang vẽ</b>: bảng vẽ vô hạn để vẽ tay, vẽ sơ đồ, dán giấy note. Tạo bằng nút <b>Trang vẽ</b> hoặc <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd>.</li>
  <li><b>Việc cần làm</b>: danh sách việc theo ngày, tuần, tháng kèm lịch (có lịch âm). Mở bằng <kbd>Ctrl</kbd>+<kbd>T</kbd>.</li>
</ul>
<h4>Lưu dữ liệu</h4>
<ul>
  <li>Mọi thứ <b>tự lưu</b> khi bạn gõ hay vẽ, không cần bấm lưu. Góc trên hiện chữ "Đã lưu".</li>
  <li>Dữ liệu nằm trong thư mục <code>%APPDATA%\\agnote\\data</code> trên máy bạn, gỡ hay cài lại app cũng không mất. Muốn sao lưu thì chép cả thư mục này đi. Bấm <b>…</b> ở góc trên bên phải rồi chọn <b>Mở thư mục các trang</b> để mở thẳng thư mục <code>pages</code> chứa các trang, ảnh nằm trong <code>assets</code>.</li>
  <li>Trang bị xóa được chuyển vào <b>Thùng rác</b> của Windows nên vẫn khôi phục được.</li>
</ul>
<h4>Hồ sơ và Cài đặt</h4>
<p>Ảnh đại diện của bạn nằm ở thanh trên cùng. Bấm vào đó (hoặc <kbd>Ctrl</kbd>+<kbd>,</kbd>) để mở <b>Cài đặt</b>: đổi tên, đổi hoặc xóa ảnh đại diện (ảnh được cắt vuông tự động), chỉnh giao diện, ngôn ngữ, và xem lại màn hình chào kèm các gợi ý cho người mới.</p>
<h4>Giao diện</h4>
<p>Trong <b>Cài đặt</b>: chọn Sáng / Tối / Theo Windows, bật <b>Dịu mắt</b> cho đỡ chói, đổi <b>màu nhấn</b> (chọn ô màu có sẵn hoặc nhập mã màu), và bật <b>nền gradient</b> cho cả cửa sổ nếu thích.</p>
<h4>Ngôn ngữ</h4>
<p>Cũng trong <b>Cài đặt</b>, mục <b>Ngôn ngữ</b>: chọn Tiếng Việt, English, Español hoặc 日本語. App tự tải lại sau khi đổi, ghi chú của bạn giữ nguyên.</p>` },
  {
    id: 'note', t: 'Ghi chú', html: `
<h4>Gõ / để chèn</h4>
<p>Gõ <kbd>/</kbd> ở đầu dòng (hoặc sau dấu cách) để mở menu chèn: tiêu đề, danh sách, checklist, bảng, ảnh, trang con, trang vẽ con, khối code, trích dẫn, đường kẻ. Gõ tiếp vài chữ để lọc (không dấu cũng được), <kbd>Enter</kbd> để chọn.</p>
<h4>Gõ tắt ở đầu dòng</h4>
<table>
  <tr><td><code>-</code> hoặc <code>*</code> rồi dấu cách</td><td>Danh sách gạch đầu dòng</td></tr>
  <tr><td><code>1.</code> rồi dấu cách</td><td>Danh sách số</td></tr>
  <tr><td><code>[]</code> rồi dấu cách</td><td>Checklist (bấm ô vuông để đánh dấu xong)</td></tr>
  <tr><td><code>#</code> / <code>##</code> / <code>###</code> rồi dấu cách</td><td>Tiêu đề 1 / 2 / 3</td></tr>
  <tr><td><code>&gt;</code> rồi dấu cách</td><td>Trích dẫn</td></tr>
  <tr><td><code>\`\`\`</code> rồi <kbd>Enter</kbd></td><td>Khối code</td></tr>
</table>
<h4>Danh sách kiểu Word</h4>
<ul>
  <li><kbd>Tab</kbd> thụt vào một cấp, <kbd>Shift</kbd>+<kbd>Tab</kbd> lùi ra. Bôi đen nhiều dòng rồi Tab để thụt cả nhóm.</li>
  <li>Nhấn <kbd>Enter</kbd> hai lần để thoát khỏi danh sách.</li>
  <li><kbd>Backspace</kbd> ở đầu dòng để bỏ gạch đầu dòng.</li>
</ul>
<h4>Định dạng</h4>
<ul>
  <li>In đậm / nghiêng / gạch chân: <kbd>Ctrl</kbd>+<kbd>B</kbd> / <kbd>I</kbd> / <kbd>U</kbd>. Màu chữ và tô nền chữ ở thanh công cụ.</li>
  <li>Căn lề như Word: <kbd>Ctrl</kbd>+<kbd>L</kbd> trái, <kbd>E</kbd> giữa, <kbd>R</kbd> phải, <kbd>J</kbd> đều hai bên. Bấm lại lần nữa để về căn trái.</li>
  <li>Liên kết: bôi đen chữ rồi <kbd>Ctrl</kbd>+<kbd>K</kbd>. Bấm vào liên kết sẽ hiện thanh nhỏ để <b>Mở</b>, <b>Sửa</b> hoặc <b>Gỡ liên kết</b>; giữ <kbd>Ctrl</kbd> rồi bấm là mở luôn.</li>
  <li>Dán từ Word hay trang web: agnote tự dọn định dạng thừa, giữ lại tiêu đề, danh sách, bảng, căn lề.</li>
</ul>
<h4>Mục lục</h4>
<ul>
  <li>Gõ <kbd>/</kbd> → <b>Mục lục</b> để chèn khối mục lục vào chỗ con trỏ. Khối liệt kê các tiêu đề trong trang, tự cập nhật khi bạn sửa tiêu đề. Bấm một dòng để nhảy tới đó. Rê chuột vào khối rồi bấm × (hoặc <kbd>Backspace</kbd> ở dòng ngay dưới) để xóa.</li>
  <li>Trang có từ 2 tiêu đề trở lên sẽ có các vạch nhỏ ở mép phải; rê chuột vào để xem danh sách tiêu đề, tiêu đề đang đọc được tô màu. <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd> (hoặc nút danh sách ở góc trên) để ghim danh sách này thành khung cố định bên phải.</li>
</ul>
<h4>Bảng</h4>
<ul>
  <li>Chèn bằng <kbd>/</kbd> → Bảng, hoặc nút bảng trên thanh công cụ.</li>
  <li><kbd>Tab</kbd> sang ô kế tiếp (ở ô cuối thì tự thêm hàng), <kbd>Shift</kbd>+<kbd>Tab</kbd> về ô trước.</li>
  <li>Khi con trỏ trong bảng sẽ hiện thanh nhỏ: thêm hàng, thêm cột, hàng tiêu đề, xóa hàng, xóa cột, xóa bảng.</li>
</ul>
<h4>Ảnh</h4>
<ul>
  <li>Dán ảnh bằng <kbd>Ctrl</kbd>+<kbd>V</kbd>, kéo thả file ảnh vào, hoặc dùng nút ảnh.</li>
  <li>Bấm vào ảnh rồi <b>kéo 4 góc</b> để phóng to, thu nhỏ tùy ý. Thanh nhỏ có sẵn cỡ Nhỏ / Vừa / Rộng / Gốc.</li>
</ul>
<h4>Xuất file</h4>
<p>Nút tải xuống ở góc trên, hoặc <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>E</kbd>: xuất ra PDF, Word (sửa tiếp được), HTML, Markdown hoặc TXT.</p>` },
  {
    id: 'board', t: 'Bảng vẽ', html: `
<h4>Công cụ (thanh dưới cùng)</h4>
<table>
  <tr><td><kbd>V</kbd></td><td>Chọn: bấm để chọn, kéo để di chuyển, kéo các ô vuông nhỏ để đổi kích thước. Kéo trên chỗ trống để chọn nhiều thứ.</td></tr>
  <tr><td><kbd>H</kbd></td><td>Bàn tay: kéo để di chuyển bảng</td></tr>
  <tr><td><kbd>P</kbd> / <kbd>M</kbd> / <kbd>E</kbd></td><td>Bút / bút dạ quang / tẩy (tẩy xóa nguyên nét bút chạm vào, không xóa hình hay chữ)</td></tr>
  <tr><td><kbd>R</kbd></td><td>Hình khối: chữ nhật, bo góc, tròn, tam giác, thoi</td></tr>
  <tr><td><kbd>L</kbd></td><td>Mũi tên nối: kéo từ hình này sang hình kia, mũi tên tự dính và đi theo khi di chuyển hình</td></tr>
  <tr><td><kbd>N</kbd></td><td>Giấy note</td></tr>
  <tr><td><kbd>T</kbd></td><td>Ô chữ</td></tr>
  <tr><td><kbd>I</kbd></td><td>Chèn ảnh (hoặc dán <kbd>Ctrl</kbd>+<kbd>V</kbd> / kéo thả ảnh vào bảng)</td></tr>
</table>
<h4>Viết chữ</h4>
<ul>
  <li><b>Nhấp đúp</b> vào hình hoặc giấy note để gõ chữ bên trong. Nhấp đúp chỗ trống để tạo ô chữ mới.</li>
  <li>Chọn một thứ rồi nhấn <kbd>Enter</kbd> cũng để sửa chữ. <kbd>Esc</kbd> để xong.</li>
</ul>
<h4>Chỉnh sửa</h4>
<ul>
  <li>Chọn một thứ sẽ hiện thanh chỉnh ở trên: màu, nền, độ dày nét, kiểu mũi tên, nét đứt, cỡ chữ, đưa lên trước / ra sau, nhân bản, xóa.</li>
  <li>Khi đang vẽ, bảng màu ở trên tự mờ đi cho khỏi che. Muốn ẩn hẳn thì bấm lại nút công cụ đang dùng (ví dụ nút bút), bấm lần nữa để hiện lại.</li>
  <li>Giữ <kbd>Shift</kbd> khi kéo góc để giữ đúng tỉ lệ.</li>
  <li>Phím mũi tên để dịch từng chút, giữ <kbd>Shift</kbd> để dịch nhanh.</li>
  <li><kbd>Ctrl</kbd>+<kbd>C</kbd> / <kbd>V</kbd> sao chép, <kbd>Ctrl</kbd>+<kbd>D</kbd> nhân bản, <kbd>Delete</kbd> xóa, <kbd>Ctrl</kbd>+<kbd>A</kbd> chọn hết.</li>
  <li><kbd>Ctrl</kbd>+<kbd>]</kbd> đưa lên trước, <kbd>Ctrl</kbd>+<kbd>[</kbd> đưa ra sau.</li>
</ul>
<h4>Di chuyển và thu phóng</h4>
<ul>
  <li>Giữ <kbd>Space</kbd> rồi kéo, kéo bằng chuột giữa, hoặc lăn chuột để di chuyển bảng.</li>
  <li><kbd>Ctrl</kbd> + lăn chuột để phóng to, thu nhỏ. <kbd>Ctrl</kbd>+<kbd>0</kbd> xem toàn bộ, <kbd>Ctrl</kbd>+<kbd>1</kbd> về 100%.</li>
  <li>Bảng rộng bao nhiêu cũng thu nhỏ được tới khi thấy hết. Vẽ, viết chữ hay dán giấy note lúc đang thu nhỏ thì nét và cỡ tự to theo, trông như khi vẽ ở 100%.</li>
  <li><b>Bản đồ nhỏ</b> ở góc dưới bên phải hiện khi bảng to hơn màn hình: khung màu là phần đang xem, bấm hoặc kéo trên bản đồ để đi tới chỗ đó. Nút bản đồ cạnh cụm phóng to để ẩn hoặc hiện.</li>
  <li>Nút chấm cạnh cụm phóng to để ẩn hoặc hiện chấm nền.</li>
</ul>
<h4>Xuất bảng vẽ</h4>
<p>Nút tải xuống ở góc trên để xuất PNG hoặc SVG. Nút sao chép bên cạnh chép cả bảng thành ảnh để dán sang chỗ khác.</p>` },
  {
    id: 'tasks', t: 'Việc cần làm', html: `
<p>Mở bằng mục <b>Việc cần làm</b> ở thanh bên hoặc <kbd>Ctrl</kbd>+<kbd>T</kbd>. Số bên cạnh là số việc hôm nay chưa xong.</p>
<h4>Thêm việc</h4>
<p>Gõ vào ô trên cùng rồi nhấn <kbd>Enter</kbd>. Việc được thêm vào ngày đang chọn. Giờ được tự nhận ra:</p>
<table>
  <tr><td><code>14:00 Họp nhóm</code></td><td>việc lúc 14:00</td></tr>
  <tr><td><code>9h-11h30 Học AWS</code></td><td>từ 9:00 đến 11:30</td></tr>
  <tr><td><code>Nộp CV 17h</code></td><td>ghi giờ ở cuối cũng được</td></tr>
  <tr><td><code>!Nộp CV</code></td><td>đánh dấu quan trọng (dấu ! đỏ)</td></tr>
</table>
<h4>Làm việc với danh sách</h4>
<ul>
  <li>Bấm <b>vòng tròn</b> để đánh dấu xong.</li>
  <li>Bấm vào bất kỳ đâu trên một việc để tick xong / bỏ tick. Muốn sửa thì bấm nút bút chì ở cuối dòng (hiện khi rê chuột) hoặc bấm chuột phải: tên, ngày, giờ, màu, quan trọng, xóa.</li>
  <li><b>Kéo</b> một việc thả vào ngày khác trên lịch (hoặc trong danh sách) để dời ngày.</li>
  <li>Muốn <b>đổi thứ tự</b> thì kéo việc lên hoặc xuống trong danh sách (hay trong ô ngày của chế độ Tháng), vạch màu cho biết chỗ sẽ thả. Ngày đã xếp tay thì việc mới thêm nằm cuối.</li>
  <li>Việc chưa xong vẫn nằm ở ngày cũ. Khi mở <b>Hôm nay</b>, chúng được nhắc lại ở trên cùng: tick xong, hoặc bấm <b>Dời hết sang hôm nay</b>.</li>
  <li>Lỡ xóa thì <kbd>Ctrl</kbd>+<kbd>Z</kbd> để lấy lại.</li>
</ul>
<h4>Lịch</h4>
<ul>
  <li>Chuyển xem <b>Ngày / Tuần / Tháng</b> ở góc trên. Bấm một ngày trên lịch để xem ngày đó, nhấp đúp để mở riêng ngày đó.</li>
  <li>Chế độ <b>Tháng</b> là lưới cả tháng: bấm chỗ trống trong một ngày để gõ việc ngay tại đó, bấm vào việc để tick, chuột phải để sửa, kéo việc sang ô khác để dời ngày. Bấm số ngày (hoặc dòng "+3 việc") để mở riêng ngày đó.</li>
  <li>Vạch nhỏ dưới ngày là ngày đó có việc chưa xong, vạch mờ là đã xong hết. Rê chuột vào ngày để xem số việc.</li>
  <li>Công tắc <b>Lịch âm</b> để ẩn / hiện ngày âm. Mùng 1 và rằm được tô màu, ngày lễ có gạch chấm, ngày nghỉ lễ số màu đỏ. Rê chuột vào ngày để xem chi tiết.</li>
  <li>Phím tắt: <kbd>←</kbd> <kbd>→</kbd> lùi / tiến, <kbd>T</kbd> về hôm nay, <kbd>N</kbd> gõ việc mới.</li>
</ul>` },
  {
    id: 'pages', t: 'Trang & tìm kiếm', html: `
<h4>Sắp xếp trang</h4>
<ul>
  <li><b>Kéo thả</b> trang ở thanh bên: thả vào mép trên / dưới để đổi thứ tự, thả vào giữa một trang để thành trang con.</li>
  <li>Nút <b>+</b> cạnh tên trang để thêm trang con. Nút <b>…</b> hoặc chuột phải để mở menu: ghim, khóa, xuất file, xóa…</li>
  <li><b>Ghim</b> trang hay dùng để nó luôn nằm ở mục "Đã ghim" trên cùng.</li>
  <li><b>Khóa</b> trang quan trọng để khỏi xóa nhầm: cạnh tên trang hiện ổ khóa nhỏ, trang cha của nó cũng không xóa được. Vẫn viết và vẽ trong trang bình thường. Khi muốn xóa thì chọn <b>Mở khóa</b> trong cùng menu.</li>
  <li>Tên trang ghi chú nằm ở thanh trên cùng, bấm vào để sửa. Trang chưa đặt tên thì hiện dòng chữ đầu tiên của trang.</li>
  <li>Thanh đường dẫn ở góc trên cho biết trang đang nằm trong trang nào, bấm để quay lại trang cha.</li>
</ul>
<h4>Mở hai trang cạnh nhau</h4>
<ul>
  <li>Đang mở một trang, <b>chuột phải</b> vào trang khác ở thanh bên → <b>Mở bên cạnh</b>, hoặc <kbd>Alt</kbd> + bấm vào trang đó. Ghi chú hay trang vẽ, ghép kiểu nào cũng được.</li>
  <li>Bấm vào bên nào thì thanh công cụ và phím tắt theo bên đó, vạch màu ở mép trên cho biết bên đang dùng.</li>
  <li>Kéo vạch giữa để đổi độ rộng, bấm <b>×</b> ở góc để đóng một bên. Bấm trang khác ở thanh bên sẽ thay vào bên đang dùng; nếu đang ghép ghi chú với trang vẽ thì thay vào bên cùng loại.</li>
</ul>
<h4>Chọn và xóa nhiều trang</h4>
<ul>
  <li><kbd>Ctrl</kbd> + bấm để chọn từng trang, <kbd>Shift</kbd> + bấm để chọn cả một dải.</li>
  <li>Rồi nhấn <kbd>Delete</kbd>, bấm <b>Xóa</b> trên thanh "Đã chọn", hoặc chuột phải → Xóa. <kbd>Esc</kbd> để bỏ chọn.</li>
</ul>
<h4>Tìm kiếm</h4>
<p><kbd>Ctrl</kbd>+<kbd>P</kbd> để tìm theo tên và nội dung trang. Gõ không dấu cũng tìm được. <kbd>Enter</kbd> mở kết quả đầu tiên.</p>
<h4>Thanh bên</h4>
<p><kbd>Ctrl</kbd>+<kbd>\\</kbd> ẩn / hiện thanh bên. Kéo mép phải thanh bên để đổi độ rộng.</p>` },
  {
    id: 'keys', t: 'Phím tắt', html: `
<h4>Chung</h4>
<table>
  <tr><td><kbd>F1</kbd></td><td>Mở hướng dẫn này</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>,</kbd></td><td>Cài đặt (tên, ảnh đại diện, giao diện, ngôn ngữ)</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>N</kbd></td><td>Trang ghi chú mới (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>N</kbd>: trang con của trang đang mở)</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd></td><td>Trang vẽ mới</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>T</kbd></td><td>Việc cần làm</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>P</kbd></td><td>Tìm trang</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>S</kbd></td><td>Lưu ngay (bình thường đã tự lưu)</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>E</kbd></td><td>Xuất file</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>\\</kbd></td><td>Ẩn / hiện thanh bên</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>Z</kbd> / <kbd>Ctrl</kbd>+<kbd>Y</kbd></td><td>Hoàn tác / làm lại</td></tr>
</table>
<h4>Ghi chú</h4>
<table>
  <tr><td><kbd>Ctrl</kbd>+<kbd>B</kbd> / <kbd>I</kbd> / <kbd>U</kbd></td><td>Đậm / nghiêng / gạch chân</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>L</kbd> / <kbd>E</kbd> / <kbd>R</kbd> / <kbd>J</kbd></td><td>Căn trái / giữa / phải / đều</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>1</kbd> / <kbd>2</kbd> / <kbd>3</kbd></td><td>Tiêu đề 1 / 2 / 3 (<kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>0</kbd>: văn bản thường)</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>8</kbd> / <kbd>7</kbd> / <kbd>9</kbd></td><td>Danh sách gạch / số / checklist</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>K</kbd></td><td>Chèn liên kết</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd></td><td>Ghim / thu gọn mục lục bên phải</td></tr>
  <tr><td><kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd></td><td>Thụt vào / lùi ra (trong bảng: sang ô kế / ô trước)</td></tr>
</table>
<h4>Bảng vẽ</h4>
<table>
  <tr><td><kbd>V</kbd> <kbd>H</kbd> <kbd>P</kbd> <kbd>M</kbd> <kbd>E</kbd></td><td>Chọn, bàn tay, bút, dạ quang, tẩy</td></tr>
  <tr><td><kbd>R</kbd> <kbd>L</kbd> <kbd>N</kbd> <kbd>T</kbd> <kbd>I</kbd></td><td>Hình khối, mũi tên, giấy note, chữ, ảnh</td></tr>
  <tr><td><kbd>Space</kbd> + kéo</td><td>Di chuyển bảng</td></tr>
  <tr><td><kbd>Ctrl</kbd> + lăn chuột</td><td>Phóng to / thu nhỏ (<kbd>Ctrl</kbd>+<kbd>0</kbd> xem hết, <kbd>Ctrl</kbd>+<kbd>1</kbd> 100%)</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>D</kbd></td><td>Nhân bản</td></tr>
  <tr><td><kbd>Ctrl</kbd>+<kbd>]</kbd> / <kbd>[</kbd></td><td>Đưa lên trước / ra sau</td></tr>
</table>
<h4>Việc cần làm</h4>
<table>
  <tr><td><kbd>←</kbd> / <kbd>→</kbd></td><td>Ngày / tuần / tháng trước, sau</td></tr>
  <tr><td><kbd>T</kbd></td><td>Về hôm nay</td></tr>
  <tr><td><kbd>N</kbd></td><td>Gõ việc mới</td></tr>
  <tr><td><kbd>Delete</kbd></td><td>Xóa việc đang mở</td></tr>
</table>` }
];
