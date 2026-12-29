// Nội dung "Có gì mới" (nút trong Cài đặt, và thẻ ở thanh bên sau khi cập nhật).
// Mỗi lần ra bản: thêm một mục LÊN ĐẦU, v trùng với version trong package.json, đủ 4 ngôn ngữ.
// Viết cho người dùng đọc: mỗi dòng một thay đổi họ thấy được, không ghi chuyện trong mã nguồn.
const CHANGELOG = [
  {
    v: '1.2.6', date: '2026-12-29',
    vi: ['<b>Khoá trang:</b> bấm chuột phải vào trang rồi chọn khoá để không lỡ tay xoá mất. Trang đã khoá vẫn viết và sửa bình thường.', '<b>Tên trang nằm ở thanh trên cùng</b>, không còn chiếm một dòng lớn đầu trang. Bấm vào tên để đổi. Trang chưa đặt tên sẽ lấy dòng chữ đầu tiên làm tên.', '<b>Xuất ghi chú ra Word:</b> có file .docx để sửa tiếp trong Word. Hộp chọn kiểu xuất cũng có biểu tượng mới dễ nhìn hơn.', '<b>Bảng vẽ mượt hơn:</b> di chuyển bằng bản đồ nhỏ hay con lăn chuột không còn bị khựng, và chấm nền hiện ở mọi mức thu phóng.'],
    en: ['<b>Lock a page:</b> right-click a page and lock it so it can’t be deleted by accident. You can still write and edit in it as usual.', '<b>Page names are now in the top bar</b> instead of a big heading on the page. Click the name to change it. A page without a name uses its first line of text.', '<b>Export notes to Word:</b> get a .docx file you can keep editing in Word. The export window also has new, clearer icons.', '<b>Smoother boards:</b> moving around with the minimap or the mouse wheel no longer jerks, and the background dots show at every zoom level.'],
    es: ['<b>Bloquea una página:</b> haz clic derecho en ella y bloquéala para no eliminarla por error. Puedes seguir escribiendo y editando como siempre.', '<b>El nombre de la página está ahora en la barra superior</b> y ya no ocupa un gran título. Haz clic en él para cambiarlo. Una página sin nombre usa su primera línea de texto.', '<b>Exporta notas a Word:</b> obtén un archivo .docx para seguir editando en Word. La ventana de exportación también tiene iconos nuevos y más claros.', '<b>Pizarras más fluidas:</b> moverse con el minimapa o la rueda del ratón ya no va a saltos, y los puntos del fondo se ven con cualquier zoom.'],
    ja: ['<b>ページのロック:</b> ページを右クリックしてロックすると、うっかり削除するのを防げます。ロック中も今までどおり編集できます。', '<b>ページ名を上のバーに移動:</b> ページ先頭の大きな見出しはなくなりました。名前をクリックすると変更できます。名前のないページは最初の行が名前になります。', '<b>Word への書き出し:</b> Word で続けて編集できる .docx ファイルを保存できます。書き出し画面のアイコンも見やすくなりました。', '<b>ボードがなめらかに:</b> ミニマップやマウスホイールでの移動がカクつかなくなり、背景の点がどの倍率でも表示されます。']
  },
  {
    v: '1.2.5', date: '2026-12-25',
    vi: ['<b>Tẩy mượt hơn:</b> bảng vẽ có nhiều nét không còn bị giật khi tẩy.', 'Di tẩy nhanh cũng xoá hết các nét trên đường đi, không còn bỏ sót.'],
    en: ['<b>Smoother eraser:</b> boards with lots of strokes no longer stutter while you erase.', 'Moving the eraser quickly now removes every stroke along the way instead of skipping some.'],
    es: ['<b>Borrador más fluido:</b> las pizarras con muchos trazos ya no van a tirones al borrar.', 'Al mover el borrador rápido se eliminan todos los trazos del recorrido, sin saltarse ninguno.'],
    ja: ['<b>消しゴムがなめらかに:</b> 線の多いボードでも、消すときにカクつかなくなりました。', '消しゴムをすばやく動かしても、通った線を残さず消せるようになりました。']
  },
  {
    v: '1.2.4', date: '2026-12-22',
    vi: ['<b>Bảng vẽ to bao nhiêu cũng xem hết được:</b> thu nhỏ tới khi thấy cả bảng, không còn bị chặn ở 10%. Vẽ, viết hay dán giấy note lúc đang thu nhỏ thì nét và cỡ tự to theo, trông như khi vẽ ở 100%.', '<b>Bản đồ nhỏ:</b> khi bảng vẽ to hơn màn hình, góc dưới bên phải hiện bản đồ cả bảng. Bấm hoặc kéo trên đó để đi tới chỗ muốn xem.', '<b>Sắp xếp việc cần làm:</b> kéo việc lên hoặc xuống để đổi thứ tự, có vạch màu báo chỗ thả.'],
    en: ['<b>See all of a board, however big:</b> zoom out until the whole board fits, with no more 10% limit. Anything you draw, write or stick on while zoomed out is sized to match, so it looks the same as at 100%.', '<b>Minimap:</b> when a board is bigger than the screen, a map of the whole board appears in the bottom-right corner. Click or drag on it to go where you want.', '<b>Reorder to-dos:</b> drag a task up or down to change the order; a colored line shows where it will land.'],
    es: ['<b>Ve toda la pizarra, por grande que sea:</b> aléjate hasta que quepa entera, sin el límite del 10%. Lo que dibujes, escribas o pegues con la vista alejada se ajusta de tamaño y se ve igual que al 100%.', '<b>Minimapa:</b> cuando la pizarra es más grande que la pantalla, aparece un mapa de toda la pizarra en la esquina inferior derecha. Haz clic o arrastra en él para ir donde quieras.', '<b>Ordena tus tareas:</b> arrastra una tarea hacia arriba o abajo para cambiar el orden; una línea de color indica dónde quedará.'],
    ja: ['<b>どんなに大きなボードも全体を表示:</b> 10% の制限がなくなり、ボード全体が収まるまで縮小できます。縮小中に描いた線や文字、付箋はそれに合わせた大きさになり、100% で描いたときと同じように見えます。', '<b>ミニマップ:</b> ボードが画面より大きいと、右下にボード全体のマップが表示されます。クリックかドラッグで見たい場所へ移動できます。', '<b>タスクの並べ替え:</b> タスクを上下にドラッグして順番を変えられます。色の線が入る位置を示します。']
  },
  {
    v: '1.2.3', date: '2026-12-22',
    vi: ['<b>Bảng vẽ:</b> bảng màu phía trên tự mờ đi khi bạn vẽ cho khỏi che hình, nhấc bút lên là hiện lại.', 'Muốn ẩn hẳn bảng màu thì bấm lại nút công cụ đang dùng (ví dụ nút bút), bấm lần nữa để hiện lại. Khi ẩn, nút có chấm nhỏ mang màu đang vẽ.'],
    en: ['<b>Boards:</b> the color bar at the top fades out while you draw so it doesn’t cover your drawing, and comes back when you lift the pen.', 'To hide the color bar completely, click the tool you are using again (for example the pen); click once more to bring it back. While it is hidden, a small dot on the button shows your current color.'],
    es: ['<b>Pizarras:</b> la barra de colores de arriba se desvanece mientras dibujas para no tapar el dibujo, y vuelve al levantar el lápiz.', 'Para ocultarla del todo, vuelve a hacer clic en la herramienta que usas (por ejemplo, el lápiz); otro clic la vuelve a mostrar. Mientras está oculta, un punto en el botón muestra el color actual.'],
    ja: ['<b>ボード:</b> 描いている間は上のカラーバーが薄くなり、絵を隠しません。ペンを離すと元に戻ります。', 'カラーバーを完全に隠すには、使っているツール（ペンなど）をもう一度クリックします。もう一度クリックすると表示されます。隠している間は、ボタンの小さな点で今の色がわかります。']
  },
  {
    v: '1.2.2', date: '2026-12-16',
    vi: ['<b>Logo mới:</b> tờ note trắng trên nền đen, gọn và rõ hơn ở cỡ nhỏ.', '<b>Màu Đen trắng:</b> tông màu mới hợp với logo, chọn ở mục Màu nhấn trong Cài đặt. Đây là màu mặc định cho người mới; màu bạn đang dùng giữ nguyên.', 'Màn hình chào đổi sang tông xám sáng.'],
    en: ['<b>New logo:</b> a white note on a dark background, cleaner and easier to read at small sizes.', '<b>Black and white:</b> a new color to match the logo. Pick it under Accent color in Settings. It is the default for new users; your current color stays as it is.', 'The welcome screen now has a light gray look.'],
    es: ['<b>Nuevo logo:</b> una nota blanca sobre fondo oscuro, más limpio y legible en tamaños pequeños.', '<b>Blanco y negro:</b> un nuevo color a juego con el logo. Elígelo en Color de acento, en Ajustes. Es el predeterminado para usuarios nuevos; tu color actual no cambia.', 'La pantalla de bienvenida ahora es gris claro.'],
    ja: ['<b>新しいロゴ:</b> 黒い背景に白い付箋。よりすっきりして、小さいサイズでも見やすくなりました。', '<b>モノクロ:</b> ロゴに合わせた新しい色です。設定のアクセントカラーから選べます。新しいユーザーの標準になり、今お使いの色はそのままです。', 'ようこそ画面が明るいグレーになりました。']
  },
  {
    v: '1.2.1', date: '2026-12-16',
    vi: ['<b>Có gì mới:</b> xem thay đổi của từng bản trong Cài đặt. Sau khi cập nhật, thanh bên cũng có thẻ báo để bạn bấm xem.'],
    en: ['<b>What’s new:</b> see the changes in each version from Settings. After an update, a card in the sidebar lets you open it too.'],
    es: ['<b>Novedades:</b> consulta los cambios de cada versión en Ajustes. Tras actualizar, también aparece una tarjeta en la barra lateral.'],
    ja: ['<b>新着情報:</b> 各バージョンの変更点を設定から確認できます。アップデート後は、サイドバーのカードからも開けます。']
  },
  {
    v: '1.2.0', date: '2026-12-16',
    vi: ['<b>Logo mới:</b> tờ note mặt cười.', '<b>Nền gradient:</b> 5 bộ màu nhạt phủ cả cửa sổ, bật trong Cài đặt.', '<b>Giao diện gọn hơn:</b> bỏ các đường kẻ phân chia. Ảnh đại diện nằm ở thanh trên, bấm vào để mở Cài đặt.', '<b>Bảng vẽ:</b> nút bật/tắt chấm nền, cạnh phần phóng to, thu nhỏ.', '<b>Người mới dùng:</b> màn hình chào màu sáng và gợi ý từng bước khi vào app lần đầu.'],
    en: ['<b>New logo:</b> a smiling sticky note.', '<b>Gradient background:</b> 5 soft color sets across the whole window. Turn it on in Settings.', '<b>Cleaner look:</b> no more divider lines. Your profile picture is in the top bar; click it to open Settings.', '<b>Boards:</b> a button to show or hide the background dots, next to the zoom controls.', '<b>New users:</b> a light welcome screen and step-by-step tips the first time you open the app.'],
    es: ['<b>Nuevo logo:</b> una nota adhesiva sonriente.', '<b>Fondo degradado:</b> 5 combinaciones suaves en toda la ventana. Actívalo en Ajustes.', '<b>Aspecto más limpio:</b> sin líneas divisorias. Tu foto está en la barra superior; haz clic en ella para abrir Ajustes.', '<b>Pizarras:</b> un botón para mostrar u ocultar los puntos del fondo, junto al zoom.', '<b>Usuarios nuevos:</b> pantalla de bienvenida clara y consejos paso a paso la primera vez que abres la app.'],
    ja: ['<b>新しいロゴ:</b> 笑顔の付箋になりました。', '<b>グラデーション背景:</b> ウィンドウ全体に広がる淡い 5 種類の配色。設定でオンにできます。', '<b>すっきりした外観:</b> 区切り線をなくしました。上部バーのプロフィール画像をクリックすると設定が開きます。', '<b>ボード:</b> 背景のドットの表示を切り替えるボタンをズームの横に追加しました。', '<b>はじめての方へ:</b> 明るいようこそ画面と、初回起動時の使い方ガイドを追加しました。']
  },
  {
    v: '1.1.0', date: '2026-12-16',
    vi: ['<b>Hai trang cạnh nhau:</b> giữ Alt rồi bấm vào trang ở thanh bên, hoặc chuột phải → Mở bên cạnh. Kéo vạch giữa để đổi độ rộng.', 'Copy hình từ bảng vẽ này dán sang bảng vẽ kia.', 'Sửa lỗi: tiêu đề trang bị cắt đuôi chữ g, y, ạ.'],
    en: ['<b>Two pages side by side:</b> hold Alt and click a page in the sidebar, or right-click → Open beside. Drag the middle bar to change the width.', 'Copy shapes from one board and paste them into another.', 'Fixed: the bottoms of letters like g and y were cut off in page titles.'],
    es: ['<b>Dos páginas lado a lado:</b> mantén Alt y haz clic en una página de la barra lateral, o clic derecho → Abrir al lado. Arrastra la barra central para cambiar el ancho.', 'Copia figuras de una pizarra y pégalas en otra.', 'Corregido: en los títulos se cortaba la parte inferior de letras como g e y.'],
    ja: ['<b>2 ページを並べて表示:</b> サイドバーのページを Alt を押しながらクリックするか、右クリック → 横に並べて開く。中央のバーをドラッグして幅を変えられます。', 'ボードの図形をコピーして、別のボードに貼り付けられます。', '修正: ページタイトルの g や y などの下側が切れる問題を直しました。']
  },
  {
    v: '1.0.4', date: '2026-12-15',
    vi: ['Sửa lỗi: bấm Mở ở liên kết mà trình duyệt không mở.'],
    en: ['Fixed: clicking Open on a link did not open the browser.'],
    es: ['Corregido: al pulsar Abrir en un enlace no se abría el navegador.'],
    ja: ['修正: リンクの「開く」を押してもブラウザーが開かない問題を直しました。']
  },
  {
    v: '1.0.3', date: '2026-12-15',
    vi: ['Hoàn tác (Ctrl+Z) nhanh hơn nhiều ở ghi chú dài.', 'Ảnh không còn trang nào dùng được tự dọn vào Thùng rác khi mở app.', 'Bảo mật chặt hơn: nội dung trong ghi chú không đọc được file trên máy, app không dùng camera, micro, vị trí.'],
    en: ['Undo (Ctrl+Z) is much faster in long notes.', 'Pictures no page uses anymore are moved to the Recycle Bin when the app starts.', 'Tighter security: note content can’t read files on your PC, and the app never uses your camera, microphone or location.'],
    es: ['Deshacer (Ctrl+Z) es mucho más rápido en notas largas.', 'Las imágenes que ya no usa ninguna página van a la Papelera al abrir la app.', 'Más seguridad: el contenido de las notas no puede leer archivos del equipo y la app no usa cámara, micrófono ni ubicación.'],
    ja: ['長いノートでの元に戻す (Ctrl+Z) が大幅に速くなりました。', 'どのページでも使われていない画像は、起動時にごみ箱へ移動します。', 'セキュリティを強化: ノートの内容から PC のファイルは読み取れず、カメラ、マイク、位置情報も使いません。']
  },
  {
    v: '1.0.2', date: '2026-12-15',
    vi: ['<b>Lịch tháng dạng lưới lớn:</b> gõ việc ngay trong ô ngày, bấm để tick, kéo sang ngày khác để dời.', 'Trang Hôm nay nhắc lại việc chưa xong từ trước.', 'Bố cục gọn hơn khi thu nhỏ cửa sổ.'],
    en: ['<b>Large month grid:</b> type a task right in a day, click to check it off, drag it to another day to move it.', 'The Today page reminds you of unfinished tasks from earlier days.', 'Better layout in small windows.'],
    es: ['<b>Cuadrícula mensual grande:</b> escribe una tarea en el propio día, haz clic para marcarla y arrástrala a otro día para moverla.', 'La página Hoy te recuerda las tareas pendientes de días anteriores.', 'Mejor diseño en ventanas pequeñas.'],
    ja: ['<b>大きな月表示:</b> 日付のマスに直接タスクを入力し、クリックで完了、ドラッグで別の日に移動できます。', '「今日」のページで、前の日から残っているタスクをお知らせします。', '小さいウィンドウでのレイアウトを改善しました。']
  }
];
