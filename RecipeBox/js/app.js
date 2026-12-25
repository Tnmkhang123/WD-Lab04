/* ==========================================================
   RecipeBox — Ứng dụng quản lý công thức nấu ăn cá nhân
   JavaScript thuần (Vanilla JS) · Đáp ứng đầy đủ FR01–FR12 & 2.3
   ========================================================== */

/* ---------- 01 · Hằng số và trạng thái ứng dụng ---------- */
const DATA_URL = "data/recipes.json";
const STORAGE_KEY = "recipebox.recipes";
const MEALDB_API = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

// Một nguồn dữ liệu duy nhất cho toàn bộ ứng dụng
let recipes = [];
let exploreResults = [];

const filters = {
  keyword: "",
  category: "all",
  difficulty: "all",
  favoriteOnly: false,
  sort: "newest",
};

/* ---------- 02 · Hàm tiện ích (chuỗi, thời gian, phân loại) ---------- */
// Escape ký tự HTML trước khi đưa dữ liệu người dùng vào innerHTML
function escapeHTML(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// FR02 · Định dạng phút thành "1 giờ 30 phút", "1 giờ", hoặc "25 phút"
function formatTime(minutes) {
  const total = Number(minutes) || 0;
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  if (hours > 0 && mins > 0) return `${hours} giờ ${mins} phút`;
  if (hours > 0) return `${hours} giờ`;
  return `${mins} phút`;
}

function getCategoryClass(category) {
  switch (category) {
    case "Món chính":
      return "cat-main";
    case "Món phụ":
      return "cat-side";
    case "Tráng miệng":
      return "cat-dessert";
    case "Đồ uống":
      return "cat-drink";
    default:
      return "cat-main";
  }
}

function getDifficultyClass(difficulty) {
  if (difficulty === "Dễ") return "diff-easy";
  if (difficulty === "Vừa") return "diff-medium";
  return "diff-hard";
}

// FR09 · Tách textarea nguyên liệu (mỗi dòng 1 mục) thành mảng sạch
function parseIngredients(rawText) {
  return String(rawText)
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

// Tìm các nguyên liệu khớp với từ khóa để nổi bật ngay trên card
function getMatchedIngredients(recipe, keyword) {
  const clean = keyword.trim().toLowerCase();
  if (!clean) return [];
  return recipe.ingredients
    .filter((ing) => ing.toLowerCase().includes(clean))
    .slice(0, 3);
}

// Ánh xạ khu vực & loại món từ TheMealDB về cấu trúc mục 2.1
function mapMealAreaToCuisine(area) {
  const asianAreas = new Set([
    "Vietnamese", "Chinese", "Japanese", "Thai", "Indian", "Malaysian", "Filipino", "Korean",
  ]);
  const europeanAreas = new Set([
    "Italian", "French", "British", "Spanish", "Greek", "Portuguese", "Dutch", "Polish", "Irish", "Croatian",
  ]);
  if (area === "Vietnamese") return "Việt Nam";
  if (asianAreas.has(area)) return "Châu Á";
  if (europeanAreas.has(area)) return "Châu Âu";
  return "Khác";
}

function mapMealCategory(mealCategory) {
  if (mealCategory === "Dessert") return "Tráng miệng";
  if (mealCategory === "Side" || mealCategory === "Starter") return "Món phụ";
  return "Món chính";
}

/* ---------- 03 · Chọn phần tử DOM một lần, dùng nhiều lần ---------- */
const grid = document.querySelector("#recipe-grid");
const stateBox = document.querySelector("#state-box");
const resultCount = document.querySelector("#result-count");

const searchInput = document.querySelector("#search-input");
const categoryFilter = document.querySelector("#category-filter");
const difficultyFilter = document.querySelector("#difficulty-filter");
const favoriteOnlyInput = document.querySelector("#favorite-only");
const sortSelect = document.querySelector("#sort-select");

const form = document.querySelector("#recipe-form");
const formErrorSummary = document.querySelector("#form-error-summary");
const formTitle = document.querySelector("#form-title");
const submitBtn = document.querySelector("#submit-btn");
const servingsInput = document.querySelector("#servings");
const servingsOutput = document.querySelector("#servings-output");
const ingredientsInput = document.querySelector("#ingredients");
const ingredientsCount = document.querySelector("#ingredients-count");
const notesInput = document.querySelector("#notes");
const notesCount = document.querySelector("#notes-count");

const exploreForm = document.querySelector("#explore-form");
const exploreInput = document.querySelector("#explore-input");
const exploreSubmitBtn = document.querySelector("#explore-submit-btn");
const exploreState = document.querySelector("#explore-state");
const exploreList = document.querySelector("#explore-list");

const navLinks = document.querySelectorAll(".nav-link");
const resetDataBtn = document.querySelector("#reset-data-btn");
const dialog = document.querySelector("#recipe-dialog");
const dialogBody = document.querySelector("#dialog-body");
const toastBox = document.querySelector("#toast");

let lastDialogOpener = null;

// Đồng bộ trạng thái active cho thanh điều hướng khi người dùng chuyển mục
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
});

/* ---------- 04 · Render card công thức và thống kê (FR02, FR03) ---------- */
function createRecipeCard(recipe) {
  const catClass = getCategoryClass(recipe.category);
  const diffClass = getDifficultyClass(recipe.difficulty);
  const favClass = recipe.favorite ? " is-favorite" : "";
  const heartFill = recipe.favorite ? "currentColor" : "none";
  const matched = getMatchedIngredients(recipe, filters.keyword);

  const matchedMarkup = matched.length
    ? `<div class="matched-ingredients" aria-label="Nguyên liệu khớp từ khóa">${matched
        .map((item) => `<span class="ingredient-hit">Khớp: ${escapeHTML(item)}</span>`)
        .join("")}</div>`
    : "";

  return `
    <article class="recipe-card" data-id="${recipe.id}">
      <div class="card-band ${catClass}">
        <span class="cat-badge">${escapeHTML(recipe.category)}</span>
        <button
          type="button"
          class="btn-fav${favClass}"
          data-action="favorite"
          aria-pressed="${recipe.favorite}"
          aria-label="${recipe.favorite ? "Bỏ yêu thích" : "Thêm vào yêu thích"} ${escapeHTML(recipe.name)}"
          title="${recipe.favorite ? "Bỏ yêu thích" : "Yêu thích"}"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="${heartFill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
          </svg>
        </button>
      </div>

      <div class="card-body">
        <h3>${escapeHTML(recipe.name)}</h3>
        <p class="cuisine-line">${escapeHTML(recipe.cuisine)} · ${recipe.servings} người</p>
        ${matchedMarkup}
        <div class="recipe-specs">
          <span class="spec-item" title="Thời gian nấu">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9"/>
              <path d="M12 7v5l3 2"/>
            </svg>
            ${formatTime(recipe.time)}
          </span>
          <span class="diff-pill ${diffClass}">${escapeHTML(recipe.difficulty)}</span>
          <span class="spec-item">${recipe.ingredients.length} nguyên liệu</span>
        </div>
      </div>

      <div class="card-actions">
        <button type="button" data-action="detail">Chi tiết</button>
        <button type="button" data-action="edit">Sửa</button>
        <button type="button" data-action="delete">Xóa</button>
      </div>
    </article>`;
}

function renderList() {
  const visible = getVisibleRecipes();
  resultCount.textContent = `${visible.length}/${recipes.length} món`;

  if (visible.length === 0) {
    grid.innerHTML = "";
    showState("empty", "Không có công thức nào khớp điều kiện lọc hiện tại.");
    return;
  }

  hideState();
  grid.innerHTML = visible.map(createRecipeCard).join("");
}

function renderStats() {
  const total = recipes.length;
  const favoriteCount = recipes.filter((r) => r.favorite).length;
  const quickCount = recipes.filter((r) => r.time <= 30).length;
  const avgMinutes = total
    ? Math.round(recipes.reduce((sum, r) => sum + r.time, 0) / total)
    : 0;

  document.querySelector("#stat-total").textContent = total;
  document.querySelector("#stat-favorite").textContent = favoriteCount;
  document.querySelector("#stat-quick").textContent = quickCount;
  document.querySelector("#stat-avg-time").textContent = formatTime(avgMinutes);
}

// Hàm trung tâm: lưu localStorage và vẽ lại toàn bộ vùng phụ thuộc dữ liệu
function refresh() {
  saveRecipes();
  renderStats();
  renderList();
}

/* ---------- 05 · Trạng thái giao diện, Fetch JSON & localStorage (FR01, FR11) ---------- */
function showState(type, message) {
  stateBox.hidden = false;
  stateBox.className = `state ${type}`;

  if (type === "loading") {
    stateBox.innerHTML = `
      <div class="skeleton-grid" aria-label="${escapeHTML(message)}">
        <div class="skeleton-card"></div>
        <div class="skeleton-card"></div>
        <div class="skeleton-card"></div>
        <div class="skeleton-card"></div>
      </div>`;
  } else if (type === "error") {
    stateBox.innerHTML = `
      <p>${escapeHTML(message)}</p>
      <button class="btn btn-primary" id="retry-btn" type="button">Thử lại</button>`;
    document.querySelector("#retry-btn").addEventListener("click", loadRecipes);
  } else {
    stateBox.innerHTML = `
      <p>${escapeHTML(message)}</p>
      <button class="btn btn-ghost btn-small" id="clear-filters-btn" type="button">Đặt lại bộ lọc</button>`;
    document.querySelector("#clear-filters-btn").addEventListener("click", resetFilters);
  }
}

function hideState() {
  stateBox.hidden = true;
}

async function loadRecipes() {
  showState("loading", "Đang tải danh sách công thức…");
  grid.innerHTML = "";
  try {
    const res = await fetch(DATA_URL);
    if (!res.ok) {
      throw new Error(`Máy chủ trả về mã ${res.status}`);
    }
    recipes = await res.json();
    refresh();
    toast(`Đã tải ${recipes.length} công thức từ ${DATA_URL}`);
  } catch (error) {
    console.error("Lỗi tải dữ liệu công thức:", error);
    resultCount.textContent = "0 món";
    showState(
      "error",
      `Không tải được dữ liệu (${error.message}). Hãy kiểm tra máy chủ cục bộ và đường dẫn file ${DATA_URL}.`
    );
  }
}

function saveRecipes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
}

function loadFromStorage() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) return false;
  try {
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return false;
    recipes = parsed;
    return true;
  } catch {
    return false;
  }
}

function resetFilters() {
  filters.keyword = "";
  filters.category = "all";
  filters.difficulty = "all";
  filters.favoriteOnly = false;
  filters.sort = "newest";

  searchInput.value = "";
  difficultyFilter.value = "all";
  favoriteOnlyInput.checked = false;
  sortSelect.value = "newest";

  categoryFilter.querySelectorAll(".chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.category === "all");
  });

  renderList();
}

resetDataBtn.addEventListener("click", () => {
  const ok = confirm("Khôi phục lại danh sách công thức gốc từ data/recipes.json?");
  if (!ok) return;
  localStorage.removeItem(STORAGE_KEY);
  resetFilters();
  loadRecipes();
});

/* ---------- 06 · Tìm kiếm, lọc kết hợp & sắp xếp (FR04, FR05, FR06) ---------- */
function getVisibleRecipes() {
  const keyword = filters.keyword.trim().toLowerCase();

  const result = recipes.filter((recipe) => {
    const ingredientsText = recipe.ingredients.join(" ").toLowerCase();
    const matchKeyword =
      keyword === "" ||
      recipe.name.toLowerCase().includes(keyword) ||
      ingredientsText.includes(keyword);
    const matchCategory =
      filters.category === "all" || recipe.category === filters.category;
    const matchDifficulty =
      filters.difficulty === "all" || recipe.difficulty === filters.difficulty;
    const matchFavorite = !filters.favoriteOnly || recipe.favorite;

    return matchKeyword && matchCategory && matchDifficulty && matchFavorite;
  });

  switch (filters.sort) {
    case "name":
      result.sort((a, b) => a.name.localeCompare(b.name, "vi"));
      break;
    case "time":
      result.sort((a, b) => a.time - b.time);
      break;
    default:
      result.sort((a, b) => b.id - a.id);
  }
  return result;
}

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
  filters.keyword = event.target.value;
  renderList();
});

// Phím tắt / đưa con trỏ vào tìm kiếm, Esc xóa nhanh từ khóa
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

  if (event.key === "Escape" && (document.activeElement === searchInput || searchInput.value !== "")) {
    searchInput.value = "";
    filters.keyword = "";
    renderList();
  }
});

// Event delegation #1: nhóm nút lọc loại món
categoryFilter.addEventListener("click", (event) => {
  const chip = event.target.closest(".chip");
  if (!chip) return;

  categoryFilter.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
  chip.classList.add("active");
  filters.category = chip.dataset.category;
  renderList();
});

difficultyFilter.addEventListener("change", () => {
  filters.difficulty = difficultyFilter.value;
  renderList();
});

favoriteOnlyInput.addEventListener("change", () => {
  filters.favoriteOnly = favoriteOnlyInput.checked;
  renderList();
});

sortSelect.addEventListener("change", () => {
  filters.sort = sortSelect.value;
  renderList();
});

/* ---------- 07 · Thao tác trên card & hộp thoại chi tiết (FR07, FR08, FR11) ---------- */
// Event delegation #2: bắt click cho mọi nút trong mọi card công thức
grid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const card = button.closest(".recipe-card");
  const id = Number(card.dataset.id);
  const recipe = recipes.find((r) => r.id === id);
  if (!recipe) return;

  const action = button.dataset.action;
  if (action === "favorite") toggleFavorite(recipe);
  else if (action === "detail") openDetail(recipe, button);
  else if (action === "edit") startEdit(recipe);
  else if (action === "delete") deleteRecipe(recipe);
});

function toggleFavorite(recipe) {
  recipe.favorite = !recipe.favorite;
  refresh();
  toast(
    recipe.favorite
      ? `Đã thêm “${recipe.name}” vào yêu thích`
      : `Đã bỏ yêu thích “${recipe.name}”`
  );
}

function openDetail(recipe, opener = null) {
  lastDialogOpener = opener;
  const catClass = getCategoryClass(recipe.category);
  const ingredientsMarkup = recipe.ingredients
    .map((item) => `<li>${escapeHTML(item)}</li>`)
    .join("");

  dialogBody.innerHTML = `
    <div class="modal-header ${catClass}">
      <div>
        <span class="cat-badge">${escapeHTML(recipe.category)}</span>
        <h2 id="dialog-title">${escapeHTML(recipe.name)}</h2>
      </div>
    </div>
    <div class="modal-content">
      <dl class="modal-facts">
        <div>
          <dt>Ẩm thực</dt>
          <dd>${escapeHTML(recipe.cuisine)}</dd>
        </div>
        <div>
          <dt>Thời gian nấu</dt>
          <dd>${formatTime(recipe.time)}</dd>
        </div>
        <div>
          <dt>Độ khó</dt>
          <dd>${escapeHTML(recipe.difficulty)}</dd>
        </div>
        <div>
          <dt>Khẩu phần</dt>
          <dd>${recipe.servings} người${recipe.favorite ? " · Yêu thích" : ""}</dd>
        </div>
      </dl>

      <h3>Nguyên liệu (${recipe.ingredients.length})</h3>
      <ul class="ingredient-list">${ingredientsMarkup}</ul>

      <p class="modal-notes">${escapeHTML(recipe.notes || "Chưa có ghi chú cách nấu cho món này.")}</p>
    </div>`;

  dialog.showModal();
}

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

// Trả focus về đúng nút đã mở hộp thoại khi đóng modal (WCAG / keyboard UX)
dialog.addEventListener("close", () => {
  if (lastDialogOpener && lastDialogOpener.isConnected) {
    lastDialogOpener.focus();
  }
  lastDialogOpener = null;
});

function deleteRecipe(recipe) {
  const ok = confirm(`Xóa công thức “${recipe.name}” khỏi sổ bếp?`);
  if (!ok) return;
  recipes = recipes.filter((r) => r.id !== recipe.id);
  refresh();
  toast(`Đã xóa công thức “${recipe.name}”`);
}

/* ---------- 08 · Form thêm, sửa và kiểm tra dữ liệu (FR09, FR10, FR11) ---------- */
function updateFormCounters() {
  servingsOutput.textContent = servingsInput.value;
  const count = parseIngredients(ingredientsInput.value).length;
  ingredientsCount.textContent = `${count} nguyên liệu`;
  notesCount.textContent = notesInput.value.length;
}

servingsInput.addEventListener("input", updateFormCounters);
ingredientsInput.addEventListener("input", updateFormCounters);
notesInput.addEventListener("input", updateFormCounters);

// Event delegation #3: xóa thông báo lỗi ngay khi người dùng sửa ô tương ứng
function clearFieldError(event) {
  const field = event.target.name;
  if (!field) return;
  const errorEl = form.querySelector(`[data-error-for="${field}"]`);
  if (errorEl) {
    errorEl.textContent = "";
    event.target.classList.remove("invalid");
    event.target.removeAttribute("aria-invalid");
  }
  const hasRemainingErrors = [...form.querySelectorAll(".error")].some(
    (el) => el.textContent.trim() !== ""
  );
  if (!hasRemainingErrors) {
    formErrorSummary.hidden = true;
    formErrorSummary.innerHTML = "";
  }
}

form.addEventListener("input", clearFieldError);
form.addEventListener("change", clearFieldError);

function validateRecipe(data) {
  const errors = {};
  if (data.name.length < 2) {
    errors.name = "Tên món ăn cần ít nhất 2 ký tự.";
  }
  if (data.category === "") {
    errors.category = "Hãy chọn một loại món.";
  }
  if (data.cuisine === "") {
    errors.cuisine = "Hãy chọn vùng ẩm thực.";
  }
  if (!Number.isInteger(data.time) || data.time < 1 || data.time > 1440) {
    errors.time = "Thời gian nấu phải là số nguyên từ 1 đến 1440 phút.";
  }
  if (data.difficulty === "") {
    errors.difficulty = "Hãy chọn mức độ khó.";
  }
  if (data.ingredients.length === 0) {
    errors.ingredients = "Nhập ít nhất 1 nguyên liệu (mỗi dòng một nguyên liệu).";
  }
  return errors;
}

function showFormErrors(errors) {
  form.querySelectorAll(".error").forEach((el) => {
    const field = el.dataset.errorFor;
    const hasError = Boolean(errors[field]);
    el.textContent = errors[field] || "";
    form.elements[field].classList.toggle("invalid", hasError);
    if (hasError) {
      form.elements[field].setAttribute("aria-invalid", "true");
    } else {
      form.elements[field].removeAttribute("aria-invalid");
    }
  });

  const entries = Object.entries(errors);
  if (entries.length === 0) {
    formErrorSummary.hidden = true;
    formErrorSummary.innerHTML = "";
    return;
  }

  formErrorSummary.hidden = false;
  formErrorSummary.innerHTML = `
    <h3>Vui lòng kiểm tra lại ${entries.length} thông tin chưa hợp lệ:</h3>
    <ul>
      ${entries
        .map(
          ([field, message]) =>
            `<li><a href="#${escapeHTML(field)}">${escapeHTML(message)}</a></li>`
        )
        .join("")}
    </ul>`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const fd = new FormData(form);
  const data = {
    name: fd.get("name").trim(),
    category: fd.get("category"),
    cuisine: fd.get("cuisine"),
    time: Number(fd.get("time")),
    difficulty: fd.get("difficulty"),
    servings: Number(fd.get("servings")),
    favorite: form.elements.favorite.checked,
    ingredients: parseIngredients(fd.get("ingredients")),
    notes: fd.get("notes").trim(),
  };

  const errors = validateRecipe(data);
  showFormErrors(errors);
  if (Object.keys(errors).length > 0) {
    formErrorSummary.focus();
    return;
  }

  const editingId = Number(fd.get("id"));
  if (editingId) {
    const recipe = recipes.find((r) => r.id === editingId);
    if (recipe) {
      Object.assign(recipe, data);
      toast(`Đã cập nhật công thức “${recipe.name}”`);
    }
  } else {
    const newRecipe = {
      id: Date.now(),
      ...data,
    };
    recipes.push(newRecipe);
    toast(`Đã thêm “${newRecipe.name}” vào sổ bếp`);
  }

  form.reset();
  refresh();
  document.querySelector("#recipes").scrollIntoView({ behavior: "smooth" });
});

function startEdit(recipe) {
  form.elements.id.value = recipe.id;
  form.elements.name.value = recipe.name;
  form.elements.category.value = recipe.category;
  form.elements.cuisine.value = recipe.cuisine;
  form.elements.time.value = recipe.time;
  form.elements.difficulty.value = recipe.difficulty;
  form.elements.servings.value = recipe.servings;
  form.elements.ingredients.value = recipe.ingredients.join("\n");
  form.elements.notes.value = recipe.notes || "";
  form.elements.favorite.checked = Boolean(recipe.favorite);

  updateFormCounters();
  formTitle.textContent = `Sửa công thức: ${recipe.name}`;
  submitBtn.textContent = "Lưu thay đổi";
  showFormErrors({});
  document.querySelector("#recipe-form-section").scrollIntoView({ behavior: "smooth" });
  form.elements.name.focus();
}

form.addEventListener("reset", () => {
  setTimeout(() => {
    form.elements.id.value = "";
    updateFormCounters();
    formTitle.textContent = "Thêm công thức mới";
    submitBtn.textContent = "Thêm công thức";
    showFormErrors({});
  }, 0);
});

/* ---------- 09 · Thông báo toast tự ẩn ---------- */
let toastTimer;
function toast(message) {
  toastBox.textContent = message;
  toastBox.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastBox.hidden = true;
  }, 2600);
}

/* ---------- 10 · Public API thật: TheMealDB (FR12) ---------- */
exploreForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const keyword = exploreInput.value.trim();
  if (!keyword) return;

  const url = `${MEALDB_API}${encodeURIComponent(keyword)}`;
  exploreList.innerHTML = "";
  exploreState.hidden = false;
  exploreState.className = "state";
  exploreState.innerHTML = `<p>Đang tìm “${escapeHTML(keyword)}” trên TheMealDB…</p>`;
  exploreSubmitBtn.disabled = true;
  exploreSubmitBtn.textContent = "Đang tìm…";
  exploreSubmitBtn.setAttribute("aria-busy", "true");

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();

    if (!json.meals || json.meals.length === 0) {
      exploreResults = [];
      exploreState.className = "state";
      exploreState.innerHTML = `<p>Không tìm thấy món ăn nào cho “${escapeHTML(keyword)}”. Hãy thử từ khóa tiếng Anh như chicken, beef, pasta.</p>`;
      return;
    }

    exploreResults = json.meals.slice(0, 8).map((meal) => {
      const ingredients = Array.from(
        { length: 20 },
        (_, i) => meal[`strIngredient${i + 1}`]
      )
        .filter((x) => x && x.trim())
        .map((x) => x.trim());

      return {
        name: meal.strMeal,
        area: meal.strArea || "Khác",
        category: mapMealCategory(meal.strCategory),
        cuisine: mapMealAreaToCuisine(meal.strArea),
        thumb: meal.strMealThumb ? `${meal.strMealThumb}/preview` : "",
        ingredients: ingredients.length ? ingredients : ["Đang cập nhật nguyên liệu"],
        notes: meal.strInstructions
          ? meal.strInstructions.trim().slice(0, 220)
          : "Thêm từ TheMealDB.",
      };
    });

    exploreState.hidden = true;
    exploreList.innerHTML = exploreResults
      .map(
        (item, index) => `
        <li>
          <img src="${escapeHTML(item.thumb)}" alt="${escapeHTML(item.name)}" width="54" height="54" loading="lazy">
          <div class="explore-info">
            <strong>${escapeHTML(item.name)}</strong>
            <span>${escapeHTML(item.area)} · ${item.ingredients.length} nguyên liệu</span>
          </div>
          <button class="btn btn-ghost btn-small" type="button" data-index="${index}">+ Thêm</button>
        </li>`
      )
      .join("");
  } catch (error) {
    exploreState.className = "state error";
    exploreState.innerHTML = `<p>Không gọi được TheMealDB API (${escapeHTML(error.message)}). Kiểm tra kết nối Internet rồi thử lại.</p>`;
  } finally {
    exploreSubmitBtn.disabled = false;
    exploreSubmitBtn.textContent = "Tìm món";
    exploreSubmitBtn.removeAttribute("aria-busy");
  }
});

// Event delegation #4: thêm món từ kết quả TheMealDB vào sổ công thức
exploreList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-index]");
  if (!button || button.disabled) return;
  const item = exploreResults[Number(button.dataset.index)];
  if (!item) return;

  recipes.push({
    id: Date.now(),
    name: item.name,
    category: item.category,
    cuisine: item.cuisine,
    time: 35,
    difficulty: "Vừa",
    servings: 2,
    favorite: false,
    ingredients: item.ingredients,
    notes: item.notes,
  });

  button.disabled = true;
  button.textContent = "Đã thêm";
  refresh();
  toast(`Đã thêm “${item.name}” từ TheMealDB`);
});

/* ---------- 11 · Khởi động ứng dụng ---------- */
updateFormCounters();
if (loadFromStorage()) {
  refresh();
} else {
  loadRecipes();
}
