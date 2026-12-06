import { typeMeta, typeIntro } from "./data.js";
import { generateResult } from "./fortune.js";
import { HISTORY_KEY, getHistory, saveHistory as _saveHistory } from "./history.js";

// 保持原页面行为：写入历史后立即刷新列表
function saveHistory(entry) {
  _saveHistory(entry);
  renderHistory();
}

// DOM 绑定、交互与渲染 —— 从原页面无损抽取
  const typeGrid = document.getElementById("typeGrid");
  const typeSelect = document.getElementById("type");
  const introBox = document.getElementById("introBox");
  const form = document.getElementById("calcForm");
  const resultSection = document.getElementById("resultSection");
  const resultBox = document.getElementById("result");
  const historyList = document.getElementById("historyList");
  const clearHistoryBtn = document.getElementById("clearHistory");

  document.getElementById("todayText").textContent =
    new Date().toLocaleDateString("zh-CN", {
      month: "long",
      day: "numeric",
      weekday: "short"
    });

  function setActiveCard(type) {
    document.querySelectorAll(".type-card").forEach((card) => {
      card.classList.toggle("active", card.dataset.type === type);
    });
  }

  function renderIntro(type) {
    const intro = typeIntro[type];
    if (!intro) {
      introBox.className = "intro-shell";
      introBox.innerHTML = "点上面的卡片，先看看每种体系在讲什么。想直接起盘的话，往下滑也可以。";
      return;
    }

    introBox.className = "intro-shell";
    introBox.innerHTML = `
      <div class="intro-panel">
        <div class="intro-main">
          <span class="intro-label">${escapeHTML(intro.subtitle)}</span>
          <h3>${escapeHTML(intro.title)}</h3>
          <p>${escapeHTML(intro.what)}</p>
          <p class="intro-good"><strong>适合</strong>${escapeHTML(intro.goodFor)}</p>
          <p class="intro-note">${escapeHTML(intro.note)}</p>
        </div>
        <div class="intro-side">
          <button type="button" class="btn btn-primary btn-sm" data-start-type="${type}">
            用${escapeHTML(intro.title)}起盘
          </button>
          <small>会跳到下面的表单</small>
        </div>
      </div>
    `;
  }

  typeGrid.addEventListener("click", (event) => {
    const card = event.target.closest(".type-card");
    if (!card) return;

    const type = card.dataset.type;
    const alreadyActive = card.classList.contains("active");

    if (alreadyActive) {
      card.classList.remove("active");
      typeSelect.value = "";
      renderIntro(null);
      return;
    }

    setActiveCard(type);
    typeSelect.value = type;
    renderIntro(type);
  });

  introBox.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-start-type]");
    if (!btn) return;

    const type = btn.dataset.startType;
    typeSelect.value = type;
    setActiveCard(type);
    document.getElementById("form").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  typeSelect.addEventListener("change", () => {
    const type = typeSelect.value;
    setActiveCard(type);
    renderIntro(type || null);
  });

  form.addEventListener("reset", () => {
    resultSection.classList.add("hidden");
    resultBox.innerHTML = "";
    setActiveCard(null);
    renderIntro(null);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!typeSelect.value) {
      alert("先选一个体系吧。");
      return;
    }

    if (!document.getElementById("consent").checked) {
      alert("先勾一下“我知道这是文化体验”。");
      return;
    }

    const data = {
      name: document.getElementById("name").value.trim() || "有缘人",
      gender: document.getElementById("gender").value,
      birthDate: document.getElementById("birthDate").value,
      birthTime: document.getElementById("birthTime").value,
      place: document.getElementById("place").value.trim() || "未填写地点",
      type: typeSelect.value,
      question: document.getElementById("question").value.trim()
    };

    const generated = generateResult(data);
    renderResult(data, generated);
    saveHistory({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: data.name,
      typeTitle: typeMeta[data.type].title,
      summary: generated.summary,
      time: new Date().toLocaleString("zh-CN", { hour12: false })
    });

    resultSection.classList.remove("hidden");
    resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  clearHistoryBtn.addEventListener("click", () => {
    if (!getHistory().length) return;
    if (!confirm("确定清空所有记录吗？")) return;
    localStorage.removeItem(HISTORY_KEY);
    renderHistory();
  });

  historyList.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-delete-id]");
    if (!btn) return;

    const id = btn.dataset.deleteId;
    if (!confirm("删掉这条记录？")) return;

    const list = getHistory().filter((item) => item.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
    renderHistory();
  });

  function renderResult(data, generated) {
    const { meta, metrics, summary, points } = generated;

    resultBox.innerHTML = `
      <div class="result-card">
        <div class="result-head">
          <div>
            <span class="result-kicker">${escapeHTML(meta.desc)}</span>
            <h2>${escapeHTML(data.name)} 的${escapeHTML(meta.title)}</h2>
            <p>
              ${escapeHTML(data.birthDate)} ${escapeHTML(data.birthTime)} ·
              ${escapeHTML(data.place)} · ${escapeHTML(data.gender)}
            </p>
          </div>
          <div class="seal">${escapeHTML(meta.seal)}</div>
        </div>
        <div class="result-body">
          <div class="metrics">
            ${metrics.map((item) => `
              <div class="metric">
                <span>${escapeHTML(item.label)}</span>
                <strong>${escapeHTML(item.value)}</strong>
              </div>
            `).join("")}
          </div>
          <div class="interpretation">
            <h3>怎么看</h3>
            <p>${escapeHTML(summary)}</p>
            <ul>
              ${points.map((point) => `<li>${escapeHTML(point)}</li>`).join("")}
            </ul>
            ${data.question ? `
              <p class="question">你问的是：${escapeHTML(data.question)}</p>
            ` : ""}
          </div>
          <p class="notice">这是简易规则跑出来的参考，不是定论。</p>
        </div>
      </div>
    `;
  }

  function renderHistory() {
    const list = getHistory();

    clearHistoryBtn.classList.toggle("hidden", list.length === 0);

    if (!list.length) {
      historyList.innerHTML = `<p class="empty">还没有记录。起一次盘，这里就会留下痕迹。</p>`;
      return;
    }

    historyList.innerHTML = list.map((item) => `
      <div class="history-item">
        <div class="history-top">
          <div class="history-meta">
            <strong>${escapeHTML(item.name)}</strong>
            <span>${escapeHTML(item.typeTitle)}</span>
          </div>
          <button type="button" class="text-btn" data-delete-id="${escapeHTML(item.id)}">删除</button>
        </div>
        <p>${escapeHTML(item.summary)}</p>
        <small>${escapeHTML(item.time)}</small>
      </div>
    `).join("");
  }

  function escapeHTML(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }


renderHistory();
