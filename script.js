const defaultMemories = [
  { text: "リビングでポケモンを見ながらご飯を食べるのが一番の思い出", furniture: "テーブル" },
  { text: "休日の午後はここでうたた寝していた", furniture: "ソファ" },
  { text: "家族写真が飾ってあった棚", furniture: "テレビ台" }
];

const defaultOwnedFurniture = [
  { name: "ソファ", color: "#faf7f2", colorName: "ミルクホワイト" },
  { name: "テーブル", color: "#c9b496", colorName: "ナチュラルウッド" },
  { name: "テレビ台", color: "#c9b496", colorName: "ナチュラルウッド" }
];

const furnitureCoords = {
  "ソファ": { left: 66, top: 54 },
  "テーブル": { left: 50, top: 64 },
  "テレビ台": { left: 30, top: 44 },
  "照明": { left: 78, top: 48 },
  "カーテン": { left: 72, top: 26 },
  "絨毯": { left: 52, top: 74 },
  "冷蔵庫": { left: 18, top: 34 },
  "キッチンシンク": { left: 22, top: 62 },
  "食器棚": { left: 36, top: 24 },
  "ベッド": { left: 64, top: 68 },
  "勉強机": { left: 42, top: 58 }
};

let memories = JSON.parse(localStorage.getItem("memories") || "null");
if (!Array.isArray(memories) || memories.length === 0) {
  memories = [...defaultMemories];
}

let ownedFurniture = JSON.parse(localStorage.getItem("ownedFurniture") || "null");
if (!Array.isArray(ownedFurniture) || ownedFurniture.length === 0) {
  ownedFurniture = [...defaultOwnedFurniture];
}

let selectedColor = "#e89b6c";
let selectedColorName = "テラコッタ";

// 画面要素の取得
const furnitureSelect = document.getElementById("furnitureSelect");
const memoryInput = document.getElementById("memoryInput");
const saveButton = document.getElementById("saveButton");
const randomButton = document.getElementById("randomButton");
const bubbleLayer = document.getElementById("bubbleLayer");
const hotspots = document.querySelectorAll(".hotspot");

const navHomeBtn = document.getElementById("navHomeBtn");
const navBuildBtn = document.getElementById("navBuildBtn");
const navListBtn = document.getElementById("navListBtn");

const homeView = document.getElementById("homeView");
const buildView = document.getElementById("buildView");
const listView = document.getElementById("listView");
const memoryListContainer = document.getElementById("memoryListContainer");

// 家を作る画面の要素
const buildFurnitureSelect = document.getElementById("buildFurnitureSelect");
const colorChips = document.querySelectorAll(".color-chip");
const selectedColorLabel = document.getElementById("selectedColorLabel");
const buyFurnitureBtn = document.getElementById("buyFurnitureBtn");
const placedFurnitureLayer = document.getElementById("placedFurnitureLayer");
const ownedFurnitureList = document.getElementById("ownedFurnitureList");

function normalizeMemory(item) {
  if (typeof item === "string") {
    return { text: item, furniture: "テーブル" };
  }
  return {
    text: item.text || "",
    furniture: item.furniture || "テーブル"
  };
}

function saveMemoriesToStorage() {
  localStorage.setItem("memories", JSON.stringify(memories));
}

function saveOwnedFurnitureToStorage() {
  localStorage.setItem("ownedFurniture", JSON.stringify(ownedFurniture));
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&")
    .replaceAll("<", "<")
    .replaceAll(">", ">")
    .replaceAll('"', "'")
    .replaceAll("'", "'");
}

// 思い出記録フォームの家具選択肢を同期
function syncMemoryFurnitureOptions() {
  if (!furnitureSelect) return;
  const currentValue = furnitureSelect.value;
  const names = Array.from(new Set(ownedFurniture.map((f) => f.name)));
  if (names.length === 0) {
    ["テーブル", "ソファ", "テレビ台"].forEach((n) => names.push(n));
  }

  furnitureSelect.innerHTML = names
    .map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`)
    .join("");

  if (names.includes(currentValue)) {
    furnitureSelect.value = currentValue;
  }
}

// 届いた家具をプレビュー＆一覧に描画
function renderOwnedFurniture() {
  placedFurnitureLayer.innerHTML = "";
  ownedFurnitureList.innerHTML = "";

  if (ownedFurniture.length === 0) {
    ownedFurnitureList.innerHTML = `<p class="hint">まだ家具がありません。「家に届ける」から追加してみましょう。</p>`;
    syncMemoryFurnitureOptions();
    return;
  }

  ownedFurniture.forEach((item, index) => {
    const baseCoord = furnitureCoords[item.name] || { left: 50, top: 50 };
    const offsetX = ((index % 3) - 1) * 4;
    const offsetY = (Math.floor(index / 3) % 2) * 4;
    const left = Math.min(Math.max(baseCoord.left + offsetX, 16), 84);
    const top = Math.min(Math.max(baseCoord.top + offsetY, 16), 86);

    const badge = document.createElement("div");
    badge.className = "placed-item";
    badge.style.left = `${left}%`;
    badge.style.top = `${top}%`;
    badge.innerHTML = `
      <span class="placed-swatch" style="background:${escapeHtml(item.color)};"></span>
      <span>${escapeHtml(item.name)}</span>
    `;
    placedFurnitureLayer.appendChild(badge);

    const card = document.createElement("div");
    card.className = "owned-card";
    card.innerHTML = `
      <div class="owned-info">
        <span class="owned-swatch" style="background:${escapeHtml(item.color)};"></span>
        <div>
          <div><strong>${escapeHtml(item.name)}</strong></div>
          <div style="font-size:11px; color:#898174;">${escapeHtml(item.colorName)}</div>
        </div>
      </div>
      <button type="button" class="remove-furniture-btn">片付ける</button>
    `;

    card.querySelector(".remove-furniture-btn").addEventListener("click", () => {
      ownedFurniture.splice(index, 1);
      saveOwnedFurnitureToStorage();
      renderOwnedFurniture();
    });

    ownedFurnitureList.appendChild(card);
  });

  syncMemoryFurnitureOptions();
}

function createBubble(memoryObj, customPos = null) {
  const normalized = normalizeMemory(memoryObj);
  const defaultPos = { left: 50, top: 48 };
  const coord = customPos || furnitureCoords[normalized.furniture] || defaultPos;

  const safeLeft = Math.min(Math.max(coord.left, 24), 76);
  const safeTop = Math.max(coord.top, 18);

  const bubble = document.createElement("div");
  bubble.className = "speech-bubble";
  bubble.style.left = `${safeLeft}%`;
  bubble.style.top = `${safeTop}%`;

  bubble.innerHTML = `
    <span class="bubble-tag">${escapeHtml(normalized.furniture)}</span>
    <div>${escapeHtml(normalized.text)}</div>
  `;

  bubbleLayer.appendChild(bubble);
}

function showRandomBubble() {
  bubbleLayer.innerHTML = "";

  if (memories.length === 0) {
    createBubble({ text: "まだ思い出がありません。", furniture: "テーブル" });
    return;
  }

  const randomIndex = Math.floor(Math.random() * memories.length);
  createBubble(memories[randomIndex]);
}

function switchView(viewName) {
  homeView.classList.add("hidden");
  buildView.classList.add("hidden");
  listView.classList.add("hidden");

  navHomeBtn.classList.remove("active");
  navBuildBtn.classList.remove("active");
  navListBtn.classList.remove("active");

  if (viewName === "build") {
    buildView.classList.remove("hidden");
    navBuildBtn.classList.add("active");
    renderOwnedFurniture();
  } else if (viewName === "list") {
    listView.classList.remove("hidden");
    navListBtn.classList.add("active");
    renderMemoryList();
  } else {
    homeView.classList.remove("hidden");
    navHomeBtn.classList.add("active");
  }
}

function renderMemoryList() {
  memoryListContainer.innerHTML = "";

  if (memories.length === 0) {
    memoryListContainer.innerHTML = `<p class="hint">まだ思い出が記録されていません。</p>`;
    return;
  }

  const availableNames = Array.from(
    new Set([
      ...ownedFurniture.map((f) => f.name),
      ...memories.map((m) => normalizeMemory(m).furniture),
      "テーブル",
      "ソファ",
      "テレビ台"
    ])
  );

  memories.forEach((item, index) => {
    const normalized = normalizeMemory(item);
    const card = document.createElement("div");
    card.className = "memory-card";

    const optionsHtml = availableNames
      .map(
        (name) =>
          `<option value="${escapeHtml(name)}" ${normalized.furniture === name ? "selected" : ""}>${escapeHtml(name)}</option>`
      )
      .join("");

    card.innerHTML = `
      <div class="memory-card-top">
        <span class="memory-card-label">思い出 #${index + 1}</span>
        <select class="edit-select">${optionsHtml}</select>
      </div>
      <textarea class="edit-textarea">${escapeHtml(normalized.text)}</textarea>
      <div class="memory-card-actions">
        <button type="button" class="update-btn">更新</button>
        <button type="button" class="delete-btn">削除</button>
      </div>
    `;

    const editSelect = card.querySelector(".edit-select");
    const editTextarea = card.querySelector(".edit-textarea");
    const updateBtn = card.querySelector(".update-btn");
    const deleteBtn = card.querySelector(".delete-btn");

    updateBtn.addEventListener("click", () => {
      const updatedText = editTextarea.value.trim();
      const updatedFurniture = editSelect.value;

      if (updatedText === "") {
        alert("思い出の文章を入力してください。");
        return;
      }

      memories[index] = { text: updatedText, furniture: updatedFurniture };
      saveMemoriesToStorage();
      alert("思い出を更新しました！");
      showRandomBubble();
    });

    deleteBtn.addEventListener("click", () => {
      if (!confirm("この思い出を削除しますか？")) return;

      memories.splice(index, 1);
      saveMemoriesToStorage();
      renderMemoryList();
      showRandomBubble();
    });

    memoryListContainer.appendChild(card);
  });
}

function applyFurnitureFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const rawValue = params.get("f") || params.get("furniture");

  if (!rawValue || !furnitureSelect) return;

  const aliasMap = {
    sofa: "ソファ",
    table: "テーブル",
    tv: "テレビ台"
  };

  const targetFurniture = aliasMap[rawValue.toLowerCase()] || rawValue;

  const matchedOption = Array.from(furnitureSelect.options).find(
    (opt) => opt.value === targetFurniture
  );

  if (matchedOption) {
    furnitureSelect.value = targetFurniture;
    switchView("home");

    const formSection = document.querySelector(".memory-form");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    if (memoryInput) {
      memoryInput.focus();
    }
  }
}

// カラーパレット選択
colorChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    colorChips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    selectedColor = chip.dataset.color;
    selectedColorName = chip.dataset.colorName;
    selectedColorLabel.textContent = `選択中の色：${selectedColorName}`;
  });
});

// 家具を購入（家に届ける）
buyFurnitureBtn.addEventListener("click", () => {
  const furnitureName = buildFurnitureSelect.value;
  const existingIndex = ownedFurniture.findIndex((f) => f.name === furnitureName);

  const newFurnitureItem = {
    name: furnitureName,
    color: selectedColor,
    colorName: selectedColorName
  };

  if (existingIndex >= 0) {
    ownedFurniture[existingIndex] = newFurnitureItem;
  } else {
    ownedFurniture.push(newFurnitureItem);
  }

  saveOwnedFurnitureToStorage();
  renderOwnedFurniture();
  alert(`「${selectedColorName}」の「${furnitureName}」が家に届きました！`);
});

// ナビゲーション
navHomeBtn.addEventListener("click", () => switchView("home"));
navBuildBtn.addEventListener("click", () => switchView("build"));
navListBtn.addEventListener("click", () => switchView("list"));

hotspots.forEach((btn) => {
  btn.addEventListener("click", () => {
    const furnitureName = btn.dataset.furniture;
    const matched = memories.filter((m) => normalizeMemory(m).furniture === furnitureName);
    const targetList = matched.length > 0 ? matched : memories;
    const chosen = targetList[Math.floor(Math.random() * targetList.length)];

    bubbleLayer.innerHTML = "";
    createBubble({
      text: normalizeMemory(chosen).text,
      furniture: furnitureName
    });
  });
});

saveButton.addEventListener("click", () => {
  const memory = memoryInput.value.trim();
  const selectedFurniture = furnitureSelect.value;

  if (memory === "") {
    alert("思い出を入力してください。");
    return;
  }

  const newEntry = { text: memory, furniture: selectedFurniture };
  memories.push(newEntry);
  saveMemoriesToStorage();

  memoryInput.value = "";
  alert(`「${selectedFurniture}」に思い出を保存しました！`);

  bubbleLayer.innerHTML = "";
  createBubble(newEntry);
});

randomButton.addEventListener("click", () => {
  showRandomBubble();
});

// 初期表示
syncMemoryFurnitureOptions();
renderOwnedFurniture();
showRandomBubble();
applyFurnitureFromUrl();