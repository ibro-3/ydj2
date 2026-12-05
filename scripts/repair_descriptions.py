#!/usr/bin/env python3
"""Add `paragraphs` (from detail #shortDesc, <br><br>-separated) to each
business, and fix the Échoppe slug whose live route is ASCII `echoppe-sada`."""
import concurrent.futures, html, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

BASE = "https://yellowdjibouti.com"
ROOT = Path(__file__).resolve().parent.parent

def fetch_text(url):
    url = urllib.parse.quote(url, safe=":/?&=#%+.-_~")
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read().decode("utf-8", "ignore")
        except Exception:
            time.sleep(1.2 * (attempt + 1))
    return ""

def paragraphs_from(h):
    i = h.find('id="shortDesc"')
    if i < 0:
        return None
    j = h.find(">", i) + 1
    k = h.find("</p>", j)
    seg = h[j:k] if k > j else h[j:j + 20000]
    seg = re.sub(r"<br\s*/?>", "\n", seg, flags=re.I)
    seg = re.sub(r"</(li|p|div|ul|ol)>", "\n", seg, flags=re.I)
    seg = re.sub(r"<[^>]+>", " ", seg)
    seg = html.unescape(seg)
    lines = [re.sub(r"\s+", " ", ln).strip(" •\t") for ln in seg.split("\n")]
    paras, cur = [], []
    for ln in lines:
        if ln:
            cur.append(ln)
        elif cur:
            paras.append(" ".join(cur)); cur = []
    if cur:
        paras.append(" ".join(cur))
    paras = [p for p in paras if len(p) >= 2]
    return paras or None

def work(b):
    if b["slug"].startswith("É") or "choppe" in b["slug"]:
        b["slug"] = "echoppe-sada"
    h = fetch_text(f"{BASE}/detail/{b['slug']}")
    paras = paragraphs_from(h) if h else None
    joined = " ".join(paras) if paras else ""
    if paras and len(joined) >= 0.5 * len(b.get("description", "")):
        b["paragraphs"] = paras
    else:
        b["paragraphs"] = [b["description"]] if b.get("description") else []
    if h and b["slug"] == "echoppe-sada":
        tels = [t for t in (html.unescape(x).strip() for x in re.findall(r'href="tel:([^"]+)"', h)) if "77604069" not in t]
        if tels and not b.get("phone"): b["phone"] = tels[0]
        wa = [w for w in re.findall(r"https://wa\.me/([^?\"'\s]+)", h) if w.strip("+") != "25377604069"]
        if wa and not b.get("whatsapp"): b["whatsapp"] = "+" + wa[0].lstrip("+")
        mails = [x for x in re.findall(r"mailto:([^\"'\s]+)", h) if "support@yellowdjibouti" not in x]
        if mails and not b.get("email"): b["email"] = html.unescape(mails[0]).strip()
        m = re.search(r"<b>\s*(\d+(?:\.\d+)?)\s*</b>\s*<span class=\"text-muted\">\((\d+) critiques\)", h)
        if m: b["rating"], b["reviewsCount"] = float(m.group(1)), int(m.group(2))
    return b

def main():
    p = ROOT / "src" / "data" / "businesses.json"
    businesses = json.loads(p.read_text(encoding="utf-8"))
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:
        businesses = list(ex.map(work, businesses))
    p.write_text(json.dumps(businesses, ensure_ascii=False, indent=1), encoding="utf-8")
    multi = sum(1 for b in businesses if len(b.get("paragraphs", [])) > 1)
    print(f"DONE {len(businesses)} businesses, {multi} with multiple paragraphs")
    print([b for b in businesses if b["slug"] == "echoppe-sada"])

if __name__ == "__main__":
    main()
