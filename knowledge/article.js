"use strict";
(() => {
  const { questions, articles, published, url, node, status } = window.RiskKnowledge;
  const $ = id => document.getElementById(id);
  const id = new URLSearchParams(location.search).get("id");
  const index = questions.findIndex(q => q.id === id);
  if(index < 0) {
    $("article-title").textContent = "找不到這個問題";
    $("article-status").textContent = "無效連結";
    const a = node("a","回到保險問題目錄");
    a.href = "insuranceedu.html#questions";
    $("article-content").append(a);
    return;
  }
  const current = questions[index];
  document.title = current.title + "｜Rhapsodia";
  $("chapter-crumb").textContent = " / " + current.chapter.title;
  $("article-title").textContent = current.title;
  $("article-status").replaceWith(status(id));

  // 小型安全 Markdown 顯示器，支援段落、標題、清單、粗體、引文及連結。
  // 所有文字以 textContent / text node 新增，不執行文章內的 HTML。
  function inline(target,text) {
    const tokens = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
    let match, last = 0;
    while ((match = tokens.exec(text)) !== null) {
      target.append(document.createTextNode(text.slice(last,match.index)));
      if (match[1]) target.append(node("strong",match[1]));
      else {
        try {
          const href = new URL(match[3],location.href);
          if (!["http:","https:"].includes(href.protocol)) throw new Error("invalid protocol");
          const a = node("a",match[2]);
          a.href = href.href;
          if (href.origin !== location.origin) { a.target = "_blank";a.rel = "noopener noreferrer"; }
          target.append(a);
        } catch { target.append(document.createTextNode(match[0])); }
      }
      last = tokens.lastIndex;
    }
    target.append(document.createTextNode(text.slice(last)));
  }
  function renderMarkdown(text,target) {
    const lines = text.replace(/\r\n/g,"\n").split("\n");
    let paragraph = [], list = null, listTag = "";
    function flush() {
      if (paragraph.length) {
        const p = node("p");inline(p,paragraph.join(" "));target.append(p);paragraph=[];
      }
      list = null;listTag = "";
    }
    for(const raw of lines) {
      const line=raw.trim();
      if(!line){flush();continue;}
      const heading = /^(#{1,3})\s+(.+)/.exec(line);
      const bullet = /^[-*]\s+(.+)/.exec(line);
      const ordered = /^\d+\.\s+(.+)/.exec(line);
      if(heading){flush();const h=node(heading[1].length===3?"h3":"h2");inline(h,heading[2]);target.append(h);}
      else if(bullet||ordered){
        const tag=bullet?"ul":"ol";
        if(paragraph.length||tag!==listTag){flush();list=node(tag);listTag=tag;target.append(list);}
        const li=node("li");inline(li,(bullet||ordered)[1]);list.append(li);
      }
      else if(line.startsWith("> ")){flush();const b=node("blockquote");inline(b,line.slice(2));target.append(b);}
      else{if(list)flush();paragraph.push(line);}
    }
    flush();
  }
  if(published(id)) {
    const entry=articles[id];
    if(entry.updated) $("article-date").textContent="更新："+entry.updated;
    const body=node("div",null,"article-body");
    renderMarkdown(entry.body,body);
    $("article-content").append(body);
  } else {
    const pending=node("div",null,"article-pending");
    pending.append(node("p","這個問題已列入寫作計畫，完整解答尚未公開。"));
    const a=node("a","先探索風險練習室 →");
    a.href="risklab.html";
    pending.append(a);
    $("article-content").append(pending);
  }
  const links=$("article-links");
  for(const [offset,label] of [[-1,"上一篇"],[1,"下一篇"]]) {
    const q=questions[index+offset];
    if(!q)continue;
    const a=node("a");
    a.href=url(q.id);
    a.append(node("small",label),node("strong",q.title));
    links.append(a);
  }
})();
