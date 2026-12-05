#!/usr/bin/env python3
"""Repair pass for harvest.py: quoted-URL retries for failed detail/blog
fetches, missing images, and a regex-based Finder icon CSS extraction."""
import html, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from harvest import clean, sanitize_html  # noqa: E402

BASE = "https://yellowdjibouti.com"
ROOT = Path(__file__).resolve().parent.parent
HDR = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"}

def q(url):
    return urllib.parse.quote(url, safe=":/?&=#%+.-_~")

def fetch(url, timeout=40):
    for attempt in range(4):
        try:
            req = urllib.request.Request(q(url), headers=HDR)
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except Exception as e:
            print(f"  retry{attempt+1} {url[:80]}: {e}", file=sys.stderr)
            time.sleep(1.5 * (attempt + 1))
    return b""

def fetch_text(url):
    return fetch(url).decode("utf-8", "ignore")

def main():
    DATA = ROOT / "src" / "data"
    businesses = json.loads((DATA / "businesses.json").read_text(encoding="utf-8"))
    posts = json.loads((DATA / "posts.json").read_text(encoding="utf-8"))

    # normalize percent-encoded slugs (e.g. %C3%89choppe-sada -> Échoppe-sada)
    for b in businesses:
        b["slug"] = urllib.parse.unquote(b["slug"]).strip()

    print("== retrying businesses without rating ==")
    for b in businesses:
        if b.get("rating") is not None:
            continue
        h = fetch_text(f"{BASE}/detail/{b['slug']}")
        if not h:
            continue
        m = re.search(r"<b>\s*(\d+(?:\.\d+)?)\s*</b>\s*<span class=\"text-muted\">\((\d+) critiques\)", h)
        if m:
            b["rating"], b["reviewsCount"] = float(m.group(1)), int(m.group(2))
        tels = [t for t in (html.unescape(x).strip() for x in re.findall(r'href="tel:([^"]+)"', h)) if "77604069" not in t]
        if tels and not b.get("phone"): b["phone"] = tels[0]
        wa = [w for w in re.findall(r"https://wa\.me/([^?\"'\s]+)", h) if w.strip("+") != "25377604069"]
        if wa and not b.get("whatsapp"): b["whatsapp"] = "+" + wa[0].lstrip("+")
        mails = [x for x in re.findall(r"mailto:([^\"'\s]+)", h) if "support@yellowdjibouti" not in x]
        if mails and not b.get("email"): b["email"] = html.unescape(mails[0]).strip()
        m = re.search(r"fi-globe.*?href=\"([^\"]+)\"", h, re.S)
        if m and not b.get("website"): b["website"] = html.unescape(m.group(1)).strip()
        print(f"  {b['slug']}: rating={b.get('rating')} phone={bool(b.get('phone'))}")
        time.sleep(0.3)

    print("== retrying blog details ==")
    known = {17: ("Mouhyadine Djama Madar", "Feb 26"), 12: ("Mouhyadine Djama Madar", "Dec 16"),
             11: ("Said Ali Omar", "Dec 08"), 7: ("Mahamoud Mohamed Ibrahim", "Oct 21"),
             6: ("Mouhyadine Djama Madar", "Oct 19"), 2: ("Mouhyadine Djama Madar", "Oct 13"),
             1: ("Said Ali Omar", "Sep 02")}
    for p in posts:
        if p["id"] in known:
            p["author"], p["date"] = known[p["id"]]
        p["slug"] = urllib.parse.unquote(p["slug"])
        if p.get("contentHtml"):
            continue
        h = fetch_text(f"{BASE}/blog/detail/{p['id']}/{p['slug']}")
        start = h.find('class="d-flex flex-wrap border-bottom')
        frag_start = h.find("<p><h1>", start) if start >= 0 else -1
        if frag_start < 0:
            frag_start = h.find("<h1>", h.find("blog-image-container"))
        frag_end = h.find("<!-- Video-->", frag_start)
        if frag_start >= 0 and frag_end > frag_start:
            p["contentHtml"] = sanitize_html(h[frag_start:frag_end])
        dm = re.search(r"fi-calendar-alt.*?<span>([^<]+)</span>", h, re.S)
        if dm: p["date"] = clean(dm.group(1))
        print(f"  blog {p['id']}: content={len(p.get('contentHtml') or '')} date={p['date']}")
        time.sleep(0.3)

    print("== retrying missing images ==")
    missing = []
    for b in businesses:
        if b.get("image") and not (ROOT / "public" / b["image"].lstrip("/")).exists():
            missing.append((f"{BASE}/uploads/{Path(b['image']).name}", ROOT / "public" / b["image"].lstrip("/")))
    for p in posts:
        if p.get("image") and not (ROOT / "public" / p["image"].lstrip("/")).exists():
            missing.append((f"{BASE}/uploads/blogs/Évaluer_la_faisabilité_financière_de_votre_projet_dans_un_business_plan.webp",
                            ROOT / "public" / p["image"].lstrip("/")))
    for url, dest in missing:
        data = fetch(url)
        if data:
            dest.parent.mkdir(parents=True, exist_ok=True); dest.write_bytes(data)
            print(f"  got {dest.name} ({len(data)}b)")

    print("== Finder icon CSS (regex extraction) ==")
    cached = Path("/tmp/opencode/ydj/theme.css")
    css = cached.read_text(encoding="utf-8", errors="ignore") if cached.exists() else fetch_text(f"{BASE}/assets/css/theme.min.css")
    faces = re.findall(r"@font-face\s*\{[^}]*finder-icons[^}]*\}", css)
    bases = re.findall(r"\[class\^=fi-\][^{]*\{[^}]+\}", css)
    icons = re.findall(r"\.fi-[a-z0-9-]+\s*:before\s*\{[^}]+\}", css)
    seen, rules = set(), []
    for r in faces + bases + icons:
        if r not in seen:
            seen.add(r); rules.append(r)
    segment = "\n".join(rules)
    segment = segment.replace("../fonts/finder-iconsa5d4.ttf?7648j3", "/fonts/finder-icons.ttf")
    segment = segment.replace("../fonts/finder-iconsa5d4.woff?7648j3", "/fonts/finder-icons.woff")
    segment = re.sub(r",\s*url\([^)]*\.svg[^)]*\)\s*format\(\"svg\"\)", "", segment)
    out = ROOT / "src" / "styles" / "finder-icons.css"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text("/* Finder icon font — extracted from yellowdjibouti.com/assets/css/theme.min.css (owner-requested replica) */\n" + segment + "\n", encoding="utf-8")
    print(f"  {len(rules)} rules ({len(faces)} font-face, {len(bases)} base, {len(icons)} icons), {out.stat().st_size} bytes")

    (DATA / "businesses.json").write_text(json.dumps(businesses, ensure_ascii=False, indent=1), encoding="utf-8")
    (DATA / "posts.json").write_text(json.dumps(posts, ensure_ascii=False, indent=1), encoding="utf-8")
    print("DONE")

if __name__ == "__main__":
    main()
