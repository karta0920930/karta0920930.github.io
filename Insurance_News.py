import requests
from bs4 import BeautifulSoup
import pandas as pd
import datetime
import os
import json
import warnings
from bs4 import XMLParsedAsHTMLWarning

# =========================
# 1. 基本設定
# =========================
# 忽略 Google News RSS 的解析警告
warnings.filterwarnings("ignore", category=XMLParsedAsHTMLWarning)

OUTPUT_DIR = "data"
if not os.path.exists(OUTPUT_DIR):
    os.makedirs(OUTPUT_DIR)

TODAY_STR = datetime.datetime.today().strftime("%Y-%m-%d")
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}

# =========================
# 2. 爬取台灣新聞 (Yahoo 新聞)
# =========================
def get_taiwan_news():
    print("🔎 嘗試抓取台灣保險新聞 (Yahoo)...")
    url = "https://tw.news.yahoo.com/search?p=%E4%BF%9D%E9%9A%AA&fr=news"
    articles = []
    TW_BLACKLIST = ["保險套", "廣告", "發財", "色情"]
    
    # --- 設定門檻：標題必須出現「保險」幾次以上 ---
    REQUIRED_COUNT = 1  # 如果要更嚴格，可以改成 2
    # ------------------------------------------

    try:
        response = requests.get(url, headers=HEADERS, timeout=15)
        soup = BeautifulSoup(response.text, "html.parser")
        items = soup.find_all("h3")
        
        for item in items:
            title_tag = item.find("a")
            if title_tag:
                raw_title = title_tag.get_text(strip=True)
                href = title_tag.get('href', '')
                
                # 清理標題來源文字
                clean_title = raw_title.split(' - ')[0].split(' | ')[0].split(' (')[0]

                # 1. 過濾黑名單
                if any(word in clean_title for word in TW_BLACKLIST):
                    continue

                # 2. 關鍵字頻率檢查：計算「保險」出現的次數
                # 注意：次數越多，過濾越嚴格，相對的新聞量會變少
                if clean_title.count("保險") < REQUIRED_COUNT:
                    continue

                if href and len(clean_title) > 10:
                    if not href.startswith('http'):
                        href = "https://tw.news.yahoo.com" + href
                    
                    articles.append({
                        "title": clean_title,
                        "link": href,
                        "date": TODAY_STR,
                        "source": "台灣新聞"
                    })
            
            if len(articles) >= 10:
                break
                
        print(f"✅ 台灣新聞抓取完成，符合門檻共 {len(articles)} 則。")
    except Exception as e:
        print(f"❌ 台灣抓取錯誤: {e}")
    return articles

# =========================
# 3. 爬取日本新聞 (Google News RSS) - 增強過濾版
# =========================

def get_japan_news():
    print("🔎 正在抓取日本保險新聞...")
    articles = []

    JP_TARGETS = [
        "保険", "生保", "損保",
        "アクチュアリー", "料率",
        "自動運転", "気候変動", "自賠責"
    ]

    # 來源 1：新日本保険新聞
    try:
        from urllib.parse import urljoin

        base_url = "https://www.shinnichi.com/"
        res = requests.get(
            base_url, headers=HEADERS, timeout=15
        )
        res.raise_for_status()
        res.encoding = res.apparent_encoding

        soup = BeautifulSoup(res.text, "html.parser")

        for a_tag in soup.find_all("a", href=True):
            title = a_tag.get_text(strip=True)
            href = a_tag.get("href", "").strip()
            link = urljoin(base_url, href)

            if (
                len(title) > 10
                and any(kw in title for kw in JP_TARGETS)
                and link.startswith(("https://", "http://"))
            ):
                if not any(a["link"] == link for a in articles):
                    articles.append({
                        "title": title,
                        "link": link,
                        "date": TODAY_STR,
                        "source": "新日本保険新聞"
                    })

            if len(articles) >= 6:
                break

    except Exception as e:
        print(f"❌ 新日本保険新聞抓取失敗: {e}")

    # 來源 2：Google News RSS
    try:
        from urllib.parse import quote

        query = "(保険 OR 損保 OR 自賠責) -site:nikkei.com"

        rss_url = (
            "https://news.google.com/rss/search?q="
            + quote(query)
            + "&hl=ja&gl=JP&ceid=JP:ja"
        )

        res = requests.get(
            rss_url, headers=HEADERS, timeout=15
        )
        res.raise_for_status()

        # 使用 XML 解析器
        soup = BeautifulSoup(res.content, "xml")
        items = soup.find_all("item")

        print(f"Google News RSS 找到 {len(items)} 則")

        for item in items:
            title_tag = item.find("title")
            link_tag = item.find("link")

            if title_tag is None or link_tag is None:
                continue

            title_text = title_tag.get_text(strip=True)
            link_text = link_tag.get_text(strip=True)

            print(f"新聞網址: {link_text[:150]}")

            # 只接受完整 HTTP / HTTPS 網址
            if not link_text.startswith(
                ("https://", "http://")
            ):
                print(f"⚠️ 無效網址，跳過: {title_text}")
                continue

            parts = title_text.rsplit(" - ", 1)
            clean_title = parts[0]
            source_name = (
                parts[1] if len(parts) > 1
                else "日本新聞"
            )

            if any(kw in clean_title for kw in JP_TARGETS):
                if not any(
                    a["link"] == link_text for a in articles
                ):
                    articles.append({
                        "title": clean_title,
                        "link": link_text,
                        "date": TODAY_STR,
                        "source": source_name
                    })

            if len(articles) >= 12:
                break

    except Exception as e:
        print(f"❌ Google News RSS 抓取失敗: {e}")

    print(f"✅ 日本新聞共 {len(articles)} 則")
    return articles


# =========================
# 4. 論文監測
# =========================
def get_journal_papers():
    journals = [
        "Journal of Financial Economics", "Journal of Banking and Finance", 
        "Journal of Corporate Finance", "Journal of Risk and Insurance", 
        "Insurance: Mathematics and Economics"
    ]
    
    all_papers = []
    print(f"🔎 開始監測 {len(journals)} 本金融頂刊...")

    for j in journals:
        # 修正：針對期刊名稱搜尋
        rss_url = f"https://news.google.com/rss/search?q=intitle:%22{j.replace(' ', '+')}%22&hl=en-US&gl=US&ceid=US:en"
        
        try:
            response = requests.get(rss_url, headers=HEADERS, timeout=15)
            soup = BeautifulSoup(response.content, "xml")
            items = soup.find_all("item")

            count = 0
            for item in items:
                title_tag = item.find("title")
                link_tag = item.find("link")
                
                if title_tag and link_tag:
                    raw_title = title_tag.get_text()
                    clean_title = raw_title.split(' - ')[0].split(' | ')[0]
                    
                    # 穩定抓取連結
                    raw_link = link_tag.get_text().strip()
                    if not raw_link and link_tag.next_sibling:
                        raw_link = str(link_tag.next_sibling).strip()

                    if "http" in raw_link:
                        all_papers.append({
                            "title": clean_title.strip(),
                            "link": raw_link,
                            "journal": j,
                            "date": TODAY_STR
                        })
                        count += 1

                if count >= 3: 
                    break 
            print(f"✅ {j}: 已抓取 {count} 篇")
        except Exception as e:
            print(f"❌ {j} 抓取失敗: {e}")
            
    return all_papers

# =========================
# 5. 主程式入口
# =========================
def main():
    # 執行抓取
    tw_news = get_taiwan_news()
    jp_news = get_japan_news()
    papers_list = get_journal_papers()
    
    # 處理新聞資料
    all_news = tw_news + jp_news
    if all_news:
        df_news = pd.DataFrame(all_news).drop_duplicates(subset="title")
        all_news = df_news.to_dict('records')
    else:
        all_news = [{"title": "今日暫無新聞更新", "link": "#", "date": TODAY_STR, "source": "系統"}]

    # 儲存新聞
    with open(os.path.join(OUTPUT_DIR, "news_data.json"), 'w', encoding='utf-8') as f:
        json.dump(all_news, f, ensure_ascii=False, indent=4)
        
    # 儲存論文
    if papers_list:
        df_papers = pd.DataFrame(papers_list).drop_duplicates(subset="title")
        papers_final = df_papers.to_dict('records')
    else:
        papers_final = []

    with open(os.path.join(OUTPUT_DIR, "paper_data.json"), 'w', encoding='utf-8') as f:
        json.dump(papers_final, f, ensure_ascii=False, indent=4)
        
    print(f"🎉 全部更新完成！新聞: {len(all_news)} 則, 論文: {len(papers_final)} 篇。")

if __name__ == "__main__":
    main()
