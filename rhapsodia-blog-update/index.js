"use strict";
(() => {
  const { chapters, questions, published, url, node, status } = window.RiskKnowledge;
  const $ = id => document.getElementById(id);
  const search = $("search"), chapterFilter = $("chapter"), statusFilter = $("status");
  $("catalog-title").textContent = "保險的 " + questions.length + " 個問題";
  for (const chapter of chapters) {
    const option = node("option", chapter.title);
    option.value = chapter.id;
    chapterFilter.append(option);
  }
  const presets = {
    a: { intro: "可以先了解保險的用途、為什麼需要保留財務彈性，以及自己擁有哪些保障。", ids: ["insurance-purpose", "young-healthy", "premium-budget", "existing-protection"] },
    b: { intro: "可以先了解資產增加後的風險、收入中斷，以及現有保障是否仍符合自己的生活。", ids: ["self-insurance", "cash-buffer", "illness-income", "review-policy"] }
  };
  const result = $("stage-result");
  for (const btn of document.querySelectorAll("[data-stage]")) {
    btn.addEventListener("click", () => {
      const already = btn.getAttribute("aria-pressed") === "true";
      document.querySelectorAll("[data-stage]").forEach(b => b.setAttribute("aria-pressed", "false"));
      result.replaceChildren();
      result.hidden = already;
      if (already) return;
      btn.setAttribute("aria-pressed", "true");
      const preset = presets[btn.dataset.stage];
      result.append(node("p", preset.intro));
      const list = node("ul");
      for (const id of preset.ids) {
        const q = questions.find(q => q.id === id);
        if (!q) continue;
        const li = node("li");
        const a = node("a", q.title);
        a.href = url(q.id);
        li.append(a);
        list.append(li);
      }
      result.append(list);
    });
  }
  function render() {
    const q = search.value.trim().toLowerCase();
    const matches = questions.filter(item => {
      const state = published(item.id) ? "published" : "planned";
      return (chapterFilter.value === "all" || item.chapter.id === chapterFilter.value)
        && (statusFilter.value === "all" || state === statusFilter.value)
        && (!q || (item.title + " " + item.chapter.title + " " + item.chapter.description).toLowerCase().includes(q));
    });
    $("catalog").replaceChildren();
    $("result-count").textContent = "顯示 " + matches.length + " / " + questions.length + " 個問題・" + questions.filter(item => published(item.id)).length + " 篇已公開";
    $("empty").hidden = matches.length !== 0;
    for (const [idx, ch] of chapters.entries()) {
      const items = matches.filter(item => item.chapter.id === ch.id);
      if (!items.length) continue;
      const section = node("section",null,"chapter");
      const intro = node("div",null,"chapter-intro");
      intro.append(node("div", "第 " + (idx+1) + " 階段", "chapter-label"), node("h3",ch.title),node("p",ch.description));
      const list = node("ul",null,"question-list");
      for (const item of items) {
        const li = node("li");
        const a = node("a",null,"question-link");
        a.href = url(item.id);
        a.append(node("span",item.title,"question-title"), status(item.id), node("span","›","arrow"));
        li.append(a);
        list.append(li);
      }
      section.append(intro,list);
      $("catalog").append(section);
    }
  }
  search.addEventListener("input",render);
  chapterFilter.addEventListener("change",render);
  statusFilter.addEventListener("change",render);
  const legacy = () => {
    const hash = location.hash.slice(1);
    const notes = {"notes/premium":"articles/premium/","notes/disclosure":"articles/disclosure/","notes/prevention":"articles/prevention/"};
    if (hash === "notes" || hash.startsWith("notes/")) location.replace(notes[hash] || "thoughts.html");
    if (["lesson","experiment","fields","gap","dots"].includes(hash)) location.replace("risklab.html#" + hash);
  };
  window.addEventListener("hashchange",legacy);
  render();
  legacy();
})();
