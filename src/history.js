// 本地历史记录存储 —— 从原页面无损抽取
export const HISTORY_KEY = "xuanji-demo-history-v2";

  function getHistory() {
    try {
      const list = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function saveHistory(entry) {
    const list = getHistory();
    list.unshift(entry);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 8)));
  }

export { getHistory, saveHistory };
