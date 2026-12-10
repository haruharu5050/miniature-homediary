const defaultMemories = [
  { text: "リビングでポケモンを見ながらご飯を食べるのが一番の思い出", furniture: "テーブル" },
  { text: "休日の午後はここでうたた寝していた", furniture: "ソファ" },
  { text: "家族写真が飾ってあった棚", furniture: "テレビ・棚" }
];

let memories = JSON.parse(localStorage.getItem("memories") || "null");
if (!Array.isArray(memories) || memories.length === 0) {
  memories = [...defaultMemories];
}

const furniturePositions = {
  "テーブル": [
    { left: 52, top: 52 },
    { left: 46, top: 48 }
  ],
  "ソファ": [
    { left: 66, top: 45 },
    { left: 60, top: 42 }
  ],
  "テレビ・棚": [
    { left: 32, top: 28 },
    { left: 26, top: 33 }
  ]
};

const memoryInput = document.getElementById("memoryInput");
const furnitureSelect = document.getElementById("furnitureSelect")
const saveButton = document.getElementById("saveButton");
const randomButton = document.getElementById("randomButton");
const bubbleLayer = document.getElementById("bubbleLayer");
const hotspots = document.querySelectorAll(".hotspot");

function normalizeMemory(item) {
  if (typeof item === "string") {
    return { text: item, furniture: "テーブル" };
  }
  return {
    text: item.text || "",
    furniture: item.furniture || "テーブル"
  };
}

function createBubble(memoryObj, customPos = null) {
  const normalized = normalizeMemory(memoryObj);
  const posList = furniturePositions[normalized.furniture] || furniturePositions["テーブル"];
  const pickedPos = customPos || posList[Math.floor(Math.random() * posList.length)];

  const safeLeft = Math.min(Math.max(pickedPos.left, 24), 76);
  const safeTop = Math.max(pickedPos.top, 18);

  const bubble = document.createElement("div");
  bubble.className = "speech-bubble";
  bubble.style.left = `${safeLeft}%`;
  bubble.style.top = `${safeTop}%`;

  bubble.innerHTML = `
    <span class="bubble-tag">${normalized.furniture}</span>
    <div>${escapeHtml(normalized.text)}</div>
  `;

  bubbleLayer.appendChild(bubble);

  while (bubbleLayer.children.length > 4) {
    bubbleLayer.removeChild(bubbleLayer.firstChild);
  }
}

function escapeHtml(str) {
  return str
    .replaceAll("&", "&")
    .replaceAll("<", "<")
    .replaceAll(">", ">")
    .replaceAll('"', "'")
    .replaceAll("'", "'");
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
  localStorage.setItem("memories", JSON.stringify(memories));

  memoryInput.value = "";
  alert(`「${selectedFurniture}」に思い出を保存しました！`);

  bubbleLayer.innerHTML = "";
  createBubble(newEntry);
});

randomButton.addEventListener("click", () => {
  showRandomBubble();
});

function applyFurnitureFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const targetFurniture = params.get("furniture");

  if (!targetFurniture || !furnitureSelect) return;

  // セレクトボックスに該当する選択肢があるか確認
  const matchedOption = Array.from(furnitureSelect.options).find(
    (opt) => opt.value === targetFurniture
  );

  if (matchedOption) {
    furnitureSelect.value = targetFurniture;

    // 家の画面を表示状態にして、入力フォームへスクロール
    if (typeof switchView === "function") {
      switchView("home");
    }

    const formSection = document.querySelector(".memory-form");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    if (memoryInput) {
      memoryInput.focus();
    }
  }
}

// 初期表示のあとにURL指定をチェック
applyFurnitureFromUrl();

showRandomBubble();