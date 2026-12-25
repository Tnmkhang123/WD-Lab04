/* ==========================================================
   ReadNest Extended — JavaScript thuần (Vanilla JS)
   Kế thừa toàn bộ WDLab04 Instruction + 8 tính năng Phần 1:
   - F1 (A): Chế độ tối (Dark Mode + localStorage)
   - F2 (A): Cập nhật tiến độ đọc (+10 trang / nhập trang)
   - F3 (A): Phím tắt (/ focus tìm kiếm, Esc xóa từ khóa)
   - F4 (A): Tìm kiếm có debounce 300 ms + "Đang tìm…"
   - F6 (B): Phân trang 8 cuốn/trang
   - F7 (B): Hoàn tác xóa (Undo toast trong 5 giây)
   - F8 (B): Xuất / nhập dữ liệu JSON
   - F9 (B): Biểu đồ theo thể loại
   ========================================================== */

/* ---------- BƯỚC 05 · Hằng số và trạng thái ứng dụng ---------- */
const DATA_URL = "data/books.json";
const STORAGE_KEY = "readnest.books";
const THEME_STORAGE_KEY = "readnest.theme";
const PAGE_SIZE = 8;
const DEBOUNCE_MS = 300;
const UNDO_TIMEOUT_MS = 5000;

const STATUS_LABELS = { want: "Muốn đọc", reading: "Đang đọc", done: "Đã đọc" };
const STATUS_ORDER = ["want", "reading", "done"];
const COVER_COLORS = ["#b5562f", "#3d6bb3", "#4f7d4a", "#c98a1d", "#7a4f9a", "#2f7d78"];

let books = [];
let exploreResults = [];
let currentPage = 1;
let searchTimer = null;
let lastDeleted = null;

const filters = {
  keyword: "",
  status: "all",
  category: "all",
  sort: "newest",
};

/* ---------- BƯỚC 06 · Hàm tiện ích: toán tử, điều kiện, chuỗi ---------- */
// Chống chèn HTML: mọi dữ liệu người dùng nhập đều đi qua hàm này trước khi vào innerHTML
function escapeHTML(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function getInitials(title) {
  return String(title)
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

function renderStars(rating) {
  if (rating === 0) return "Chưa chấm";
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

function getProgress(book) {
  if (book.status === "done") return 100;
  if (!book.pages) return 0;
  return Math.min(100, Math.round((book.pagesRead / book.pages) * 100));
}

/* ---------- BƯỚC 08 · Chọn phần tử DOM một lần, dùng nhiều lần ---------- */
const grid = document.querySelector("#book-grid");
const stateBox = document.querySelector("#state-box");
const resultCount = document.querySelector("#result-count");
const paginationBox = document.querySelector("#pagination");
const categoryChartBox = document.querySelector("#category-chart");

const searchInput = document.querySelector("#search-input");
const searchStatus = document.querySelector("#search-status");
const themeToggleBtn = document.querySelector("#theme-toggle");

const statusFilter = document.querySelector("#status-filter");
const categoryFilter = document.querySelector("#category-filter");
const sortSelect = document.querySelector("#sort-select");

const form = document.querySelector("#book-form");
const formTitle = document.querySelector("#form-title");
const submitBtn = document.querySelector("#submit-btn");
const ratingInput = document.querySelector("#rating");
const ratingOutput = document.querySelector("#rating-output");
const descInput = document.querySelector("#description");
const descCount = document.querySelector("#desc-count");

const exploreForm = document.querySelector("#explore-form");
const exploreInput = document.querySelector("#explore-input");
const exploreState = document.querySelector("#explore-state");
const exploreList = document.querySelector("#explore-list");

const exportBtn = document.querySelector("#export-btn");
const importBtn = document.querySelector("#import-btn");
const importFileInput = document.querySelector("#import-file");
const resetDataBtn = document.querySelector("#reset-data-btn");

const dialog = document.querySelector("#book-dialog");
const dialogBody = document.querySelector("#dialog-body");
const toastBox = document.querySelector("#toast");

/* ---------- F1 · Chế độ tối (Dark Mode + localStorage) ---------- */
function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  themeToggleBtn.setAttribute("aria-pressed", String(isDark));
  themeToggleBtn.textContent = isDark ? "☀️ Chế độ sáng" : "🌙 Chế độ tối";
}

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  applyTheme(savedTheme === "dark" ? "dark" : "light");
}

function toggleTheme() {
  const isDark = document.body.classList.toggle("dark");
  const nextTheme = isDark ? "dark" : "light";
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  applyTheme(nextTheme);
  toast(isDark ? "Đã bật chế độ tối" : "Đã chuyển sang chế độ sáng");
}

themeToggleBtn.addEventListener("click", toggleTheme);

/* ---------- BƯỚC 09 + F2 · Tạo HTML cho MỘT cuốn sách ---------- */
function createBookCard(book) {
  const progress = getProgress(book);
  const readingControls =
    book.status === "reading"
      ? `
      <div class="reading-progress-box">
        <div class="reading-progress-label">
          <span>Tiến độ đọc</span>
          <strong>${book.pagesRead}/${book.pages} trang (${progress}%)</strong>
        </div>
        <div class="reading-progress-controls">
          <button type="button" class="btn-progress-plus" data-action="add-pages">+10 trang</button>
          <input
            type="number"
            class="pages-input"
            min="0"
            max="${book.pages}"
            value="${book.pagesRead}"
            aria-label="Nhập số trang đã đọc cho ${escapeHTML(book.title)}"
          >
          <button type="button" class="btn-progress-save" data-action="set-pages">Lưu</button>
        </div>
      </div>`
      : "";

  return `
    <article class="book-card" data-id="${book.id}">
      <div class="cover" style="background:${book.color}">
        <span class="badge status-${book.status}">${STATUS_LABELS[book.status]}</span>
        <span class="cover-initials">${escapeHTML(getInitials(book.title))}</span>
      </div>
      <div class="book-body">
        <h3>${escapeHTML(book.title)}</h3>
        <p class="author">${escapeHTML(book.author)} · ${book.year || "—"}</p>
        <div class="meta">
          <span>${escapeHTML(book.category)}</span>
          <span class="stars" title="${book.rating}/5">${renderStars(book.rating)}</span>
        </div>
        <div class="progress" title="Tiến độ ${progress}%">
          <span style="width:${progress}%"></span>
        </div>
        ${readingControls}
      </div>
      <div class="card-actions">
        <button type="button" data-action="detail">Chi tiết</button>
        <button type="button" data-action="status">Đổi trạng thái</button>
        <button type="button" data-action="edit">Sửa</button>
        <button type="button" data-action="delete">Xóa</button>
      </div>
    </article>`;
}

/* ---------- BƯỚC 10 + F6 · Render danh sách có phân trang ---------- */
function renderBooks() {
  const visible = getVisibleBooks();
  resultCount.textContent = `${visible.length}/${books.length} cuốn`;

  if (visible.length === 0) {
    grid.innerHTML = "";
    paginationBox.hidden = true;
    paginationBox.innerHTML = "";
    showState("empty", "Không có cuốn sách nào khớp điều kiện lọc. Thử từ khóa khác nhé!");
    return;
  }

  const totalPages = Math.ceil(visible.length / PAGE_SIZE);
  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;

  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = visible.slice(start, start + PAGE_SIZE);

  hideState();
  grid.innerHTML = pageItems.map(createBookCard).join("");
  renderPagination(totalPages, visible.length);
}

/* ---------- F6 · Thanh điều hướng phân trang ---------- */
function renderPagination(totalPages, totalItems) {
  if (totalPages <= 1) {
    paginationBox.hidden = true;
    paginationBox.innerHTML = "";
    return;
  }

  const pageNumbers = Array.from({ length: totalPages }, (_, index) => {
    const page = index + 1;
    const activeClass = page === currentPage ? " active" : "";
    const ariaCurrent = page === currentPage ? ' aria-current="page"' : "";
    return `<button type="button" class="page-btn${activeClass}" data-page="${page}"${ariaCurrent}>${page}</button>`;
  }).join("");

  paginationBox.hidden = false;
  paginationBox.innerHTML = `
    <span class="pagination-info">Trang ${currentPage} / ${totalPages} · ${totalItems} cuốn</span>
    <div class="pagination-buttons">
      <button type="button" class="page-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>← Trước</button>
      ${pageNumbers}
      <button type="button" class="page-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}>Sau →</button>
    </div>`;
}

paginationBox.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-page]");
  if (!button || button.disabled) return;
  currentPage = Number(button.dataset.page);
  renderBooks();
  document.querySelector("#shelf").scrollIntoView({ behavior: "smooth", block: "start" });
});

/* ---------- BƯỚC 11 · Thống kê bằng reduce và danh sách thể loại động ---------- */
function renderStats() {
  const total = books.length;
  const reading = books.filter((b) => b.status === "reading").length;
  const done = books.filter((b) => b.status === "done").length;
  const rated = books.filter((b) => b.rating > 0);
  const avg = rated.length
    ? rated.reduce((sum, b) => sum + b.rating, 0) / rated.length
    : 0;

  document.querySelector("#stat-total").textContent = total;
  document.querySelector("#stat-reading").textContent = reading;
  document.querySelector("#stat-done").textContent = done;
  document.querySelector("#stat-rating").textContent = avg.toFixed(1);
}

function renderCategoryOptions() {
  const categories = [...new Set(books.map((b) => b.category))].sort((a, b) =>
    a.localeCompare(b, "vi")
  );
  categoryFilter.innerHTML =
    `<option value="all">Mọi thể loại</option>` +
    categories
      .map((c) => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`)
      .join("");
  categoryFilter.value = categories.includes(filters.category) ? filters.category : "all";
}

/* ---------- F9 · Biểu đồ thanh ngang theo thể loại ---------- */
function renderCategoryChart() {
  if (books.length === 0) {
    categoryChartBox.innerHTML =
      `<p class="chart-empty">Chưa có sách nào trong tủ để vẽ biểu đồ.</p>`;
    return;
  }

  const countsByCategory = books.reduce((acc, book) => {
    const category = book.category || "Khác";
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {});

  const entries = Object.entries(countsByCategory).sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "vi")
  );
  const maxCount = Math.max(...entries.map(([, count]) => count));

  categoryChartBox.innerHTML = entries
    .map(([category, count], index) => {
      const widthPercent = Math.round((count / maxCount) * 100);
      const sharePercent = Math.round((count / books.length) * 100);
      const barColor = COVER_COLORS[index % COVER_COLORS.length];
      return `
        <div class="chart-row" title="${escapeHTML(category)}: ${count} cuốn (${sharePercent}%)">
          <span class="chart-label">${escapeHTML(category)}</span>
          <div class="chart-track">
            <div class="chart-bar" style="width:${widthPercent}%; background:${barColor}"></div>
          </div>
          <span class="chart-count">${count} cuốn</span>
        </div>`;
    })
    .join("");
}

// Gọi mỗi khi dữ liệu thay đổi: lưu + vẽ lại mọi phần phụ thuộc vào dữ liệu
function refresh() {
  saveBooks();
  renderCategoryOptions();
  renderStats();
  renderCategoryChart();
  renderBooks();
}

/* ---------- BƯỚC 12 · Hiển thị trạng thái: đang tải / lỗi / rỗng ---------- */
function showState(type, message) {
  stateBox.hidden = false;
  stateBox.className = `state ${type}`;
  if (type === "loading") {
    stateBox.innerHTML = `<div class="spinner"></div><p>${escapeHTML(message)}</p>`;
  } else if (type === "error") {
    stateBox.innerHTML = `<p>⚠ ${escapeHTML(message)}</p><button class="btn btn-primary" id="retry-btn" type="button">Thử tải lại</button>`;
    document.querySelector("#retry-btn").addEventListener("click", loadBooks);
  } else {
    stateBox.innerHTML = `<p>${escapeHTML(message)}</p>`;
  }
}

function hideState() {
  stateBox.hidden = true;
}

/* ---------- BƯỚC 13 · Fetch API: tải JSON bất đồng bộ ---------- */
async function loadBooks() {
  showState("loading", "Đang tải tủ sách…");
  grid.innerHTML = "";
  paginationBox.hidden = true;
  try {
    const res = await fetch(DATA_URL);
    if (!res.ok) {
      throw new Error(`Máy chủ trả về mã ${res.status}`);
    }
    books = await res.json();
    currentPage = 1;
    refresh();
    toast(`Đã tải ${books.length} cuốn sách từ ${DATA_URL}`);
  } catch (error) {
    console.error("Lỗi tải dữ liệu:", error);
    resultCount.textContent = "0 cuốn";
    showState(
      "error",
      `Không tải được dữ liệu (${error.message}). Hãy mở trang bằng Live Server / XAMPP và kiểm tra đường dẫn file JSON.`
    );
  }
}

/* ---------- BƯỚC 14 · localStorage: lưu & khôi phục dữ liệu ---------- */
function saveBooks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function loadFromStorage() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) return false;
  try {
    books = JSON.parse(saved);
    return Array.isArray(books);
  } catch {
    return false;
  }
}

resetDataBtn.addEventListener("click", () => {
  const ok = confirm("Khôi phục lại 10 cuốn sách mặc định từ data/books.json?");
  if (!ok) return;
  localStorage.removeItem(STORAGE_KEY);
  lastDeleted = null;
  filters.keyword = "";
  filters.status = "all";
  filters.category = "all";
  filters.sort = "newest";
  searchInput.value = "";
  sortSelect.value = "newest";
  statusFilter.querySelectorAll(".chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.status === "all");
  });
  currentPage = 1;
  loadBooks();
});

/* ---------- F8 · Xuất / Nhập dữ liệu JSON ---------- */
function exportBooks() {
  const payload = JSON.stringify(books, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "books-export.json";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  toast(`Đã xuất ${books.length} cuốn sách ra books-export.json`);
}

function normalizeImportedBook(raw, index) {
  if (!raw || typeof raw !== "object") return null;
  const title = String(raw.title ?? "").trim();
  const author = String(raw.author ?? "").trim();
  if (title.length < 2 || author === "") return null;

  const status = STATUS_ORDER.includes(raw.status) ? raw.status : "want";
  const pages = Number.isInteger(Number(raw.pages)) && Number(raw.pages) > 0 ? Number(raw.pages) : 200;
  let pagesRead = Number.isFinite(Number(raw.pagesRead)) ? Math.max(0, Math.min(pages, Math.floor(Number(raw.pagesRead)))) : 0;
  if (status === "done") pagesRead = pages;
  if (status === "want") pagesRead = 0;

  const ratingNum = Number(raw.rating);
  const rating = Number.isInteger(ratingNum) && ratingNum >= 0 && ratingNum <= 5 ? ratingNum : 0;
  const yearNum = raw.year === null || raw.year === "" || raw.year === undefined ? null : Number(raw.year);

  return {
    id: Number.isFinite(Number(raw.id)) ? Number(raw.id) : Date.now() + index,
    title,
    author,
    category: String(raw.category || "Khác").trim() || "Khác",
    year: Number.isInteger(yearNum) ? yearNum : null,
    pages,
    pagesRead,
    status,
    rating,
    color: typeof raw.color === "string" && raw.color.startsWith("#")
      ? raw.color
      : COVER_COLORS[index % COVER_COLORS.length],
    description: String(raw.description ?? "").trim(),
  };
}

async function importBooksFromFile(file) {
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error("File JSON phải chứa mảng sách không rỗng.");
    }

    const normalized = parsed
      .map((item, idx) => normalizeImportedBook(item, idx))
      .filter(Boolean);

    if (normalized.length === 0) {
      throw new Error("Không tìm thấy cuốn sách hợp lệ nào trong file.");
    }

    books = normalized;
    lastDeleted = null;
    currentPage = 1;
    refresh();
    toast(`Đã nhập ${books.length} cuốn sách từ ${file.name}`);
  } catch (error) {
    console.error("Lỗi nhập JSON:", error);
    toast(`Nhập file thất bại: ${error.message}`, { duration: 4000 });
  } finally {
    importFileInput.value = "";
  }
}

exportBtn.addEventListener("click", exportBooks);
importBtn.addEventListener("click", () => importFileInput.click());
importFileInput.addEventListener("change", (event) => {
  const [file] = event.target.files;
  if (file) importBooksFromFile(file);
});

/* ---------- BƯỚC 15 + F4 · Tìm kiếm có debounce 300 ms ---------- */
let suppressNextSlash = false;

searchInput.addEventListener("beforeinput", (event) => {
  if (suppressNextSlash && event.data === "/") {
    event.preventDefault();
    suppressNextSlash = false;
  }
});

searchInput.addEventListener("input", (event) => {
  if (suppressNextSlash && event.target.value === "/") {
    event.target.value = "";
    suppressNextSlash = false;
    return;
  }
  suppressNextSlash = false;

  const nextKeyword = event.target.value;
  clearTimeout(searchTimer);
  searchStatus.hidden = false;

  searchTimer = setTimeout(() => {
    filters.keyword = nextKeyword;
    currentPage = 1;
    searchStatus.hidden = true;
    renderBooks();
  }, DEBOUNCE_MS);
});

/* ---------- F3 · Phím tắt (/ focus ô tìm kiếm, Esc xóa từ khóa) ---------- */
document.addEventListener("keydown", (event) => {
  if (dialog.open) return;

  const activeTag = document.activeElement?.tagName;
  const isTypingField =
    activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT";

  if (
    event.key === "/" &&
    !isTypingField &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  ) {
    event.preventDefault();
    suppressNextSlash = true;
    searchInput.focus();
    searchInput.select();
    setTimeout(() => {
      suppressNextSlash = false;
    }, 100);
    return;
  }

  if (event.key === "Escape") {
    const hasSearchText = searchInput.value !== "" || filters.keyword !== "";
    if (document.activeElement === searchInput || hasSearchText) {
      clearTimeout(searchTimer);
      searchStatus.hidden = true;
      searchInput.value = "";
      filters.keyword = "";
      currentPage = 1;
      renderBooks();
    }
  }
});

/* ---------- BƯỚC 16 · Sự kiện click trên nhóm nút lọc (event delegation) ---------- */
statusFilter.addEventListener("click", (event) => {
  const chip = event.target.closest(".chip");
  if (!chip) return;

  statusFilter.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
  chip.classList.add("active");
  filters.status = chip.dataset.status;
  currentPage = 1;
  renderBooks();
});

/* ---------- BƯỚC 17 · Sự kiện change trên select ---------- */
categoryFilter.addEventListener("change", () => {
  filters.category = categoryFilter.value;
  currentPage = 1;
  renderBooks();
});

sortSelect.addEventListener("change", () => {
  filters.sort = sortSelect.value;
  currentPage = 1;
  renderBooks();
});

/* ---------- BƯỚC 18 · Hàm lọc và sắp xếp tập trung ---------- */
function getVisibleBooks() {
  const keyword = filters.keyword.trim().toLowerCase();

  const result = books.filter((book) => {
    const matchKeyword =
      book.title.toLowerCase().includes(keyword) ||
      book.author.toLowerCase().includes(keyword);
    const matchStatus = filters.status === "all" || book.status === filters.status;
    const matchCategory = filters.category === "all" || book.category === filters.category;
    return matchKeyword && matchStatus && matchCategory;
  });

  switch (filters.sort) {
    case "title":
      result.sort((a, b) => a.title.localeCompare(b.title, "vi"));
      break;
    case "rating":
      result.sort((a, b) => b.rating - a.rating);
      break;
    case "year":
      result.sort((a, b) => (b.year || 0) - (a.year || 0));
      break;
    default:
      result.sort((a, b) => b.id - a.id);
  }
  return result;
}

/* ---------- BƯỚC 19 + F2 · Event delegation cho mọi nút trên mọi card ---------- */
grid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const card = button.closest(".book-card");
  const id = Number(card.dataset.id);
  const book = books.find((b) => b.id === id);
  if (!book) return;

  const action = button.dataset.action;
  if (action === "detail") openDetail(book);
  else if (action === "status") cycleStatus(book);
  else if (action === "edit") startEdit(book);
  else if (action === "delete") deleteBook(book);
  else if (action === "add-pages") updateReadingProgress(book, book.pagesRead + 10);
  else if (action === "set-pages") {
    const input = card.querySelector(".pages-input");
    const value = Number(input.value);
    if (!Number.isFinite(value) || value < 0) {
      toast("Số trang đã đọc phải là số không âm.");
      return;
    }
    updateReadingProgress(book, Math.floor(value));
  }
});

// Cho phép nhấn Enter trong ô nhập trang trên card để lưu nhanh (F2)
grid.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || !event.target.matches(".pages-input")) return;
  event.preventDefault();
  const card = event.target.closest(".book-card");
  const saveBtn = card?.querySelector('button[data-action="set-pages"]');
  if (saveBtn) saveBtn.click();
});

/* ---------- BƯỚC 20 + F2 + F7 · Cập nhật, tiến độ đọc và xóa có hoàn tác ---------- */
function updateReadingProgress(book, nextPages) {
  const clampedPages = Math.max(0, Math.min(book.pages, nextPages));
  book.pagesRead = clampedPages;

  if (book.pages > 0 && book.pagesRead >= book.pages) {
    book.status = "done";
    refresh();
    toast(`Chúc mừng! Bạn đã đọc xong “${book.title}”`);
    return;
  }

  refresh();
  toast(`“${book.title}”: ${book.pagesRead}/${book.pages} trang (${getProgress(book)}%)`);
}

function cycleStatus(book) {
  const next = STATUS_ORDER[(STATUS_ORDER.indexOf(book.status) + 1) % STATUS_ORDER.length];
  book.status = next;
  if (next === "done") book.pagesRead = book.pages;
  if (next === "want") book.pagesRead = 0;
  refresh();
  toast(`“${book.title}” → ${STATUS_LABELS[next]}`);
}

function deleteBook(book) {
  const ok = confirm(`Xóa “${book.title}” khỏi tủ sách?`);
  if (!ok) return;

  const index = books.findIndex((b) => b.id === book.id);
  lastDeleted = { book: { ...book }, index };

  books = books.filter((b) => b.id !== book.id);
  refresh();
  toast(`Đã xóa “${book.title}”`, { undo: true, duration: UNDO_TIMEOUT_MS });
}

function undoDelete() {
  if (!lastDeleted) return;
  const { book, index } = lastDeleted;
  lastDeleted = null;

  const insertIndex = Math.min(index, books.length);
  books.splice(insertIndex, 0, book);
  refresh();
  toast(`Đã hoàn tác: khôi phục “${book.title}”`);
}

/* ---------- BƯỚC 21 · Hộp thoại chi tiết với <dialog> ---------- */
function openDetail(book) {
  dialogBody.innerHTML = `
    <div class="cover" style="background:${book.color}">
      <span class="badge status-${book.status}">${STATUS_LABELS[book.status]}</span>
      <span class="cover-initials">${escapeHTML(getInitials(book.title))}</span>
    </div>
    <div class="modal-content">
      <h2>${escapeHTML(book.title)}</h2>
      <dl>
        <dt>Tác giả</dt><dd>${escapeHTML(book.author)}</dd>
        <dt>Thể loại</dt><dd>${escapeHTML(book.category)}</dd>
        <dt>Năm xuất bản</dt><dd>${book.year || "—"}</dd>
        <dt>Tiến độ</dt><dd>${book.pagesRead}/${book.pages} trang (${getProgress(book)}%)</dd>
        <dt>Đánh giá</dt><dd class="stars">${renderStars(book.rating)}</dd>
      </dl>
      <p>${escapeHTML(book.description || "Chưa có ghi chú.")}</p>
    </div>`;
  dialog.showModal();
}

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

/* ---------- BƯỚC 23 · Phản hồi trực tiếp khi nhập: range + bộ đếm ký tự ---------- */
ratingInput.addEventListener("input", () => {
  ratingOutput.textContent = ratingInput.value;
});

descInput.addEventListener("input", () => {
  descCount.textContent = descInput.value.length;
});

// Người dùng sửa lại ô đang báo lỗi → xóa thông báo lỗi của riêng ô đó
form.addEventListener("input", (event) => {
  const field = event.target.name;
  const errorEl = form.querySelector(`[data-error-for="${field}"]`);
  if (errorEl) {
    errorEl.textContent = "";
    event.target.classList.remove("invalid");
  }
});

/* ---------- BƯỚC 24, 25, 26 · Form submit, validation, thêm & sửa ---------- */
function validate(data) {
  const errors = {};
  const currentYear = new Date().getFullYear();

  if (data.title.length < 2) errors.title = "Tên sách cần ít nhất 2 ký tự.";
  if (data.author === "") errors.author = "Vui lòng nhập tác giả.";
  if (data.category === "") errors.category = "Hãy chọn một thể loại.";
  if (data.year !== null && (data.year < 1000 || data.year > currentYear)) {
    errors.year = `Năm phải từ 1000 đến ${currentYear}.`;
  }
  if (!Number.isInteger(data.pages) || data.pages <= 0) {
    errors.pages = "Số trang phải là số nguyên dương.";
  }
  return errors;
}

function showErrors(errors) {
  form.querySelectorAll(".error").forEach((el) => {
    const field = el.dataset.errorFor;
    el.textContent = errors[field] || "";
    form.elements[field].classList.toggle("invalid", Boolean(errors[field]));
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const fd = new FormData(form);
  const data = {
    title: fd.get("title").trim(),
    author: fd.get("author").trim(),
    category: fd.get("category"),
    year: fd.get("year") === "" ? null : Number(fd.get("year")),
    pages: Number(fd.get("pages")),
    rating: Number(fd.get("rating")),
    status: fd.get("status"),
    description: fd.get("description").trim(),
  };

  const errors = validate(data);
  showErrors(errors);
  if (Object.keys(errors).length > 0) {
    form.querySelector(".invalid").focus();
    return;
  }

  const editingId = Number(fd.get("id"));
  if (editingId) {
    const book = books.find((b) => b.id === editingId);
    if (book) {
      Object.assign(book, data);
      if (book.status === "done") book.pagesRead = book.pages;
      if (book.status === "want") book.pagesRead = 0;
      if (book.pagesRead > book.pages) book.pagesRead = book.pages;
      toast(`Đã cập nhật “${book.title}”`);
    }
  } else {
    const newBook = {
      id: Date.now(),
      ...data,
      pagesRead: data.status === "done" ? data.pages : 0,
      color: COVER_COLORS[books.length % COVER_COLORS.length],
    };
    books.push(newBook);
    currentPage = 1;
    toast(`Đã thêm “${newBook.title}” vào tủ sách`);
  }

  form.reset();
  refresh();
  document.querySelector("#shelf").scrollIntoView({ behavior: "smooth" });
});

function startEdit(book) {
  form.elements.id.value = book.id;
  form.elements.title.value = book.title;
  form.elements.author.value = book.author;

  // Đảm bảo thể loại tồn tại trong select (kể cả sách nhập từ JSON ngoài)
  const categorySelect = form.elements.category;
  const hasOption = [...categorySelect.options].some((opt) => opt.value === book.category);
  if (!hasOption && book.category) {
    const option = document.createElement("option");
    option.value = book.category;
    option.textContent = book.category;
    categorySelect.append(option);
  }
  categorySelect.value = book.category;

  form.elements.year.value = book.year ?? "";
  form.elements.pages.value = book.pages;
  form.elements.rating.value = book.rating;
  form.elements.status.value = book.status;
  form.elements.description.value = book.description || "";
  ratingOutput.textContent = book.rating;
  descCount.textContent = descInput.value.length;

  formTitle.textContent = `Sửa sách: ${book.title}`;
  submitBtn.textContent = "✓ Lưu thay đổi";
  showErrors({});
  document.querySelector("#book-form-section").scrollIntoView({ behavior: "smooth" });
  form.elements.title.focus();
}

form.addEventListener("reset", () => {
  setTimeout(() => {
    form.elements.id.value = "";
    ratingOutput.textContent = ratingInput.value;
    descCount.textContent = descInput.value.length;
    formTitle.textContent = "Thêm sách mới";
    submitBtn.textContent = "＋ Thêm vào tủ sách";
    showErrors({});
  }, 0);
});

/* ---------- BƯỚC 27 + F7 · Thông báo toast tự ẩn & nút Hoàn tác ---------- */
let toastTimer;
function toast(message, options = {}) {
  const { undo = false, duration = 2500 } = options;

  toastBox.innerHTML = undo
    ? `<span>${escapeHTML(message)}</span><button type="button" class="toast-undo-btn" data-action="undo">Hoàn tác</button>`
    : `<span>${escapeHTML(message)}</span>`;
  toastBox.hidden = false;

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastBox.hidden = true;
    if (undo) lastDeleted = null;
  }, duration);
}

toastBox.addEventListener("click", (event) => {
  const undoBtn = event.target.closest('button[data-action="undo"]');
  if (undoBtn) undoDelete();
});

/* ---------- BƯỚC 28 & 29 · Gọi Public API thật: Open Library ---------- */
exploreForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const keyword = exploreInput.value.trim();
  if (!keyword) return;

  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(
    keyword
  )}&limit=8&fields=key,title,author_name,first_publish_year,number_of_pages_median,cover_i`;

  exploreList.innerHTML = "";
  exploreState.hidden = false;
  exploreState.className = "state loading";
  exploreState.innerHTML = `<div class="spinner"></div><p>Đang gọi Open Library…</p>`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();

    exploreResults = (json.docs || []).map((doc) => ({
      title: doc.title,
      author: doc.author_name ? doc.author_name[0] : "Không rõ",
      year: doc.first_publish_year ?? null,
      pages: doc.number_of_pages_median ?? 200,
      coverId: doc.cover_i,
    }));

    if (exploreResults.length === 0) {
      exploreState.className = "state";
      exploreState.innerHTML = `<p>Không tìm thấy sách nào cho “${escapeHTML(keyword)}”.</p>`;
      return;
    }

    exploreState.hidden = true;
    exploreList.innerHTML = exploreResults
      .map(
        (item, index) => `
        <li>
          ${
            item.coverId
              ? `<img src="https://covers.openlibrary.org/b/id/${item.coverId}-S.jpg" alt="Bìa ${escapeHTML(item.title)}" loading="lazy">`
              : `<span class="no-cover" aria-hidden="true">📖</span>`
          }
          <div class="info">
            <strong>${escapeHTML(item.title)}</strong>
            <span>${escapeHTML(item.author)} · ${item.year ?? "—"}</span>
          </div>
          <button class="btn btn-ghost btn-small" type="button" data-index="${index}">＋ Thêm</button>
        </li>`
      )
      .join("");
  } catch (error) {
    exploreState.className = "state error";
    exploreState.innerHTML = `<p>⚠ Không gọi được API (${escapeHTML(error.message)}). Kiểm tra kết nối Internet rồi thử lại.</p>`;
  }
});

exploreList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-index]");
  if (!button || button.disabled) return;
  const item = exploreResults[Number(button.dataset.index)];
  if (!item) return;

  books.push({
    id: Date.now(),
    title: item.title,
    author: item.author,
    category: "Công nghệ",
    year: item.year,
    pages: item.pages,
    pagesRead: 0,
    status: "want",
    rating: 0,
    color: COVER_COLORS[books.length % COVER_COLORS.length],
    description: "Thêm từ Open Library.",
  });

  button.disabled = true;
  button.textContent = "✓ Đã thêm";
  currentPage = 1;
  refresh();
  toast(`Đã thêm “${item.title}” vào tủ sách`);
});

/* ---------- BƯỚC 14 · Khởi động ứng dụng ---------- */
initTheme();
if (loadFromStorage()) {
  refresh();
} else {
  loadBooks();
}
