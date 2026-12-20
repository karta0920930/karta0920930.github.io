// 題目目錄。新增題目：加一組 [文章代號, 問題標題, 適用階段]。
// 適用階段：all = 共同閱讀，a = 初入職場，b = 資產累積。
// 文章代號請用英數、小寫及連字號，不要重複。
window.RISK_CHAPTERS = [
  {
    id: "why", title: "為什麼需要保險？", description: "先理解保險的目的，以及它和儲蓄、投資的關係。",
    questions: [
      ["insurance-purpose", "我有存款也有投資，為什麼還需要保險？", "all"],
      ["unused-premium", "如果一輩子都沒理賠，保費不就浪費了？", "all"],
      ["etf-or-insurance", "把保費拿去買 ETF，不是比較划算嗎？", "all"],
      ["young-healthy", "我還年輕、身體健康，現在需要保險嗎？", "a"],
      ["self-insurance", "如果我有足夠的錢，是不是可以不用買保險？", "b"]
    ]
  },
  {
    id: "business", title: "保險公司與業務員", description: "理解經營方式、定價邏輯與不同角色的利益關係。",
    questions: [
      ["insurer-profit", "保險公司到底靠什麼賺錢？", "all"],
      ["premium-breakdown", "我付的保費，到底去了哪裡？", "all"],
      ["sales-incentives", "為什麼不同業務員推薦的商品都不一樣？", "all"],
      ["claim-refusal", "為什麼保險公司收了錢，還可能不理賠？", "all"],
      ["shared-interest", "保險公司的利益與我的利益一定衝突嗎？", "all"]
    ]
  },
  {
    id: "risks", title: "認識自己的風險", description: "從生活、財務、已有保障和能承擔的損失出發。",
    questions: [
      ["personal-risks", "我的日常生活中，有哪些可能造成重大財務損失的風險？", "all"],
      ["illness-income", "生病最可怕的是醫療費，還是沒有工作收入？", "all"],
      ["cash-buffer", "我的存款可以承擔多大的意外？", "all"],
      ["existing-protection", "我已有健保、勞保及公司福利，還缺什麼？", "all"],
      ["death-protection", "如果我沒有家庭扶養責任，需要考慮死亡保障嗎？", "b"],
      ["risk-management", "哪些風險可以自行承擔，哪些需要考慮保險？", "all"],
      ["changing-risk", "我現在的風險與剛出社會時有什麼不同？", "b"]
    ]
  },
  {
    id: "choose", title: "如何判斷保險適不適合我？", description: "理解保障成本、契約及投保前需要確認的事情。",
    questions: [
      ["premium-budget", "我每個月到底應該花多少錢買保險？", "all"],
      ["coverage-amount", "我要怎麼知道保障金額夠不夠？", "all"],
      ["term-vs-refund", "掛け捨て保険（不還本型）與還本型保險有何不同？", "all"],
      ["term-vs-whole", "定期保險和終身保險有什麼差別？", "all"],
      ["price-vs-value", "保險越便宜越好嗎？", "all"],
      ["coverage-limit", "為什麼不能用一張保單保障所有事情？", "all"],
      ["read-proposal", "我要怎麼看懂業務員給我的建議書？", "all"],
      ["before-signing", "簽約之前，我有哪些問題一定要問？", "all"]
    ]
  },
  {
    id: "review", title: "買完保險之後", description: "面對人生變化、保單檢視、理賠及事故預防。",
    questions: [
      ["review-policy", "怎麼知道我現在的保險還適不適合自己？", "b"],
      ["life-change", "如果我加薪、換工作或買房，需要重新評估保障嗎？", "b"],
      ["asset-growth", "如果我的存款越來越多，可以減少保障嗎？", "b"],
      ["claim-preparation", "發生事故後，我應該確認哪些文件與給付條件？", "all"],
      ["loss-prevention", "怎麼降低未來必須使用保險的可能性？", "all"]
    ]
  }
];
