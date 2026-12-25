# WD-Lab04 — JavaScript, DOM, Events & API

> **Môn học:** Thiết Kế Web (Web Design) — Bài 12: JavaScript, DOM, Events & API  
> **Sinh viên:** Trần Nguyễn Minh Khang (`24110181`) — Lớp `24TTH2`  
> **Công nghệ:** HTML5, CSS3 và JavaScript thuần (**Vanilla JS**, không dùng framework/thư viện JS)

Repository này chứa trọn bộ hai ứng dụng web động của bài thực hành **WD-Lab04**, bộ ảnh minh chứng thực tế (`evidence/`) và tài liệu kiến trúc sản phẩm/thiết kế:

1. **`ReadNest-extended/`** *(Phần 1 — 25%)*: Ứng dụng quản lý tủ sách cá nhân kế thừa toàn bộ WDLab04 Instruction và mở rộng **8 tính năng JavaScript mới** (4 nhóm A + 4 nhóm B).
2. **`RecipeBox/`** *(Phần 2 — 40%)*: Ứng dụng quản lý công thức nấu ăn cá nhân xây dựng mới hoàn toàn theo kiến trúc `trạng thái → render → sự kiện → dữ liệu ngoài`, đáp ứng đủ **FR01–FR12**, mục **2.3** và tích hợp **TheMealDB Public API**.

---

## Cấu trúc thư mục

```text
WD-Lab04/
├── README.md                                  # Tài liệu tổng quan dự án & hướng dẫn chạy
├── PRODUCT.md                                 # Đặc tả ngữ cảnh sản phẩm dùng chung
├── .gitignore                                 # Bỏ qua tệp tạm hệ thống (.DS_Store, .impeccable cache)
├── ReadNest-extended/                         # Phần 1: ReadNest mở rộng (8 tính năng mới)
│   ├── index.html
│   ├── styles.css
│   ├── js/app.js
│   └── data/books.json                        # 10 cuốn sách mẫu (thống kê 10 / 3 / 4 / 4.3)
├── RecipeBox/                                 # Phần 2: Sổ công thức nấu ăn RecipeBox
│   ├── index.html
│   ├── styles.css
│   ├── DESIGN.md                              # Hệ thống thiết kế Herb-Tin & Market Card
│   ├── js/app.js
│   └── data/recipes.json                      # 12 công thức Việt–Á–Âu (12 / 5 / 7 / 35 phút)
└── evidence/                                  # Bộ ảnh chụp minh chứng thực tế (S1–S7)
```

---

## Hướng dẫn chạy cục bộ

> **Lưu ý:** Không mở trực tiếp qua `file://` vì `fetch()` tới file JSON cục bộ bị trình duyệt chặn theo chính sách CORS.

- **Cách 1 (XAMPP):** Đặt thư mục trong `htdocs/WD-Lab04/` và mở:
  - ReadNest Extended: `http://localhost/WD-Lab04/ReadNest-extended/`
  - RecipeBox: `http://localhost/WD-Lab04/RecipeBox/`
- **Cách 2 (Python HTTP Server / VS Code Live Server):**
  ```bash
  python3 -m http.server 5500
  # Mở http://localhost:5500/ReadNest-extended/ hoặc http://localhost:5500/RecipeBox/
  ```

---

## Phần 1 — ReadNest Extended (`ReadNest-extended/`)

Giữ nguyên toàn bộ chức năng gốc theo Instruction (fetch JSON, CRUD, lọc/sắp xếp, `<dialog>`, form validation, `localStorage`, Open Library API) và bổ sung **8 tính năng mới**:

| Mã | Nhóm | Tính năng | Kỹ thuật JavaScript chính |
|---|---|---|---|
| **F1** | A | Chế độ tối (Dark Mode) | `classList.toggle("dark")`, CSS custom properties, `localStorage` |
| **F2** | A | Cập nhật tiến độ đọc trên card | Event delegation, `+10 trang` & nhập trang, `Math.min`, tự chuyển `Đã đọc` |
| **F3** | A | Phím tắt (`/` & `Esc`) | `keydown`, `beforeinput` guard, `focus()`, `select()` |
| **F4** | A | Tìm kiếm có debounce 300 ms | `setTimeout` / `clearTimeout`, chỉ báo `"Đang tìm…"` |
| **F6** | B | Phân trang 8 cuốn/trang | `slice()`, `Math.ceil()`, event delegation `#pagination`, tự về trang 1 khi lọc |
| **F7** | B | Hoàn tác xóa trong 5 giây | Lưu bản sao + vị trí `lastDeleted`, `splice()`, toast có nút `Hoàn tác` |
| **F8** | B | Xuất / Nhập dữ liệu JSON | `Blob`, `URL.createObjectURL`, `input[type=file]`, `file.text()`, `JSON.parse` |
| **F9** | B | Biểu đồ thanh ngang theo thể loại | `reduce()` gom nhóm thể loại, render DOM động với `style="width: ...%"` |

---

## Phần 2 — RecipeBox (`RecipeBox/`)

- **Dữ liệu gốc (`data/recipes.json`):** 12 công thức phủ đủ 4 loại món (`Món chính`, `Món phụ`, `Tráng miệng`, `Đồ uống`), 4 vùng ẩm thực (`Việt Nam`, `Châu Á`, `Châu Âu`, `Khác`), 3 độ khó (`Dễ`, `Vừa`, `Khó`).
- **Tính năng (`FR01–FR12`):**
  - Tải JSON bằng `fetch` + `async/await` + `res.ok` + `try...catch`, có skeleton loading & thông báo lỗi kèm nút `Thử lại`.
  - Render card động từ mảng `recipes` bằng `map` + `join`, định dạng thời gian qua `formatTime()` (`1 giờ 30 phút`).
  - Thống kê trực tiếp: Tổng món, Yêu thích, Nấu nhanh `≤ 30 phút`, Thời gian trung bình.
  - Tìm theo **tên món hoặc nguyên liệu** (hiển thị nhãn `Khớp:` trực tiếp trên card), kết hợp lọc loại món, độ khó, checkbox *"Chỉ món yêu thích"* và sắp xếp (Mới thêm / Tên A→Z / Nấu nhanh nhất).
  - Nút `♥` bật/tắt yêu thích tức thì; hộp thoại `<dialog>` xem chi tiết kèm danh sách nguyên liệu `<ul>` và tự trả focus khi đóng.
  - Form thêm/sửa (`novalidate`, `FormData`, textarea nguyên liệu mỗi dòng 1 mục, thanh trượt khẩu phần `1–10`, validation 6 trường kèm bảng tóm tắt lỗi `role="alert"`).
  - Tìm tối đa 8 món từ **TheMealDB Public API** (`themealdb.com/api/json/v1/1/search.php?s=...`), ảnh `/preview`, chuyển đổi về cấu trúc chuẩn và thêm vào sổ bếp.
  - Responsive mượt trên desktop (`1280px`) và mobile (`375px–390px`), `0` lỗi Console, hỗ trợ `prefers-reduced-motion`.
