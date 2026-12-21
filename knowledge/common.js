"use strict";
window.RiskKnowledge = (() => {
  const chapters = window.RISK_CHAPTERS || [];
  const articles = window.RISK_ARTICLES || {};
  const questions = chapters.flatMap((chapter, i) =>
    chapter.questions.map(([id, title, stage]) => ({ id, title, stage, chapter, chapterNumber: i+1 }))
  );
  function published(id) {
    return typeof articles[id]?.body === "string" && articles[id].body.trim().length > 0;
  }
  function url(id) { return "question.html?id=" + encodeURIComponent(id); }
  function node(tag, text, className) {
    const el = document.createElement(tag);
    if (text !== undefined && text !== null) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function status(id) {
    const yes = published(id);
    return node("span", yes ? "已公開" : "待撰寫", "state" + (yes ? " published" : ""));
  }
  return { chapters, articles, questions, published, url, node, status };
})();
