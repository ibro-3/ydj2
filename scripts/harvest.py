#!/usr/bin/env python3
"""Harvest Yellow Djibouti public content + assets into local typed JSON data.

Requested by the site owner to rebuild yellowdjibouti.com as a TypeScript
Next.js app. Downloads logos/hero/category icons/business & blog images and
the Finder icon font locally (no hotlinking at runtime), and emits
src/data/{businesses,categories,posts}.json. Re-runnable; skips existing files.
"""
import concurrent.futures, html, json, re, sys, urllib.parse, urllib.request
from pathlib import Path

BASE = "https://yellowdjibouti.com"
ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public" / "assets"
DATA = ROOT / "src" / "data"
DATA.mkdir(parents=True, exist_ok=True)
HDR = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"}
UA = urllib.request.Request(BASE + "/annuaire", headers=HDR)

def fetch(url, timeout=30):
    url = urllib.parse.quote(url, safe=":/?&=#%+.-_~")  # accented slugs/filenames
    req = urllib.request.Request(url, headers=HDR)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()

def fetch_text(url):
    return fetch(url).decode("utf-8", "ignore")

def clean(s):
    s = re.sub(r"<script.*?</script>|<style.*?</style>", " ", s, flags=re.S)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()

def sanitize(name):
    name = urllib.parse.unquote(name).split("?")[0]
    return re.sub(r"[^A-Za-z0-9._-]", "_", name).strip("_") or "image"

def download(url, dest: Path):
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and dest.stat().st_size > 0:
        return str(dest)
    try:
        data = fetch(url, timeout=40)
        if data:
            dest.write_bytes(data)
    except Exception as e:
        print(f"  ! download failed {url}: {e}", file=sys.stderr)
    return str(dest)

def load_more(page):
    boundary = "----ydjboundary1234"
    parts = []
    for k, v in [("page", str(page)), ("keyword", ""), ("category_id", "")]:
        parts.append(f"--{boundary}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n")
    body = ("".join(parts) + f"--{boundary}--\r\n").encode()
    req = urllib.request.Request(
        BASE + "/annuaire/load_more", data=body, method="POST",
        headers={**HDR, "Content-Type": f"multipart/form-data; boundary={boundary}",
                 "X-Requested-With": "XMLHttpRequest"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.loads(r.read().decode("utf-8", "ignore"))

def parse_cards(chunk_html):
    out = []
    chunks = chunk_html.split('class="card bg-secondary card-hover')
    for ch in chunks[1:]:
        m_img = re.search(r'<img src="(https://yellowdjibouti\.com/uploads/[^"]+)"', ch)
        m_a = re.search(r'href="https://yellowdjibouti\.com/detail/([^"]+)"\s+title="([^"]*)"', ch, re.S)
        if not m_a:
            continue
        slug = html.unescape(m_a.group(1)).strip()
        name = clean(html.unescape(m_a.group(2))) or clean(re.sub(r"<[^>]+>", " ", m_a.group(0)))
        m_desc = re.search(r'business-description[^>]*>(.*?)</p>', ch, re.S)
        desc = clean(m_desc.group(1)) if m_desc else ""
        infos = [clean(x) for x in re.findall(r'info-text">([^<]+)</span>', ch)]
        out.append({
            "slug": slug, "name": name,
            "imageUrl": m_img.group(1) if m_img else "",
            "description": desc,
            "category": infos[0] if infos else "",
            "address": infos[1] if len(infos) > 1 else "",
        })
    return out

ALLOWED = {"h1","h2","h3","h4","p","ul","ol","li","strong","em","b","i","br","blockquote","a"}
def sanitize_html(fragment):
    def repl(m):
        tag = m.group(1).lower()
        if tag not in ALLOWED:
            return " "
        if tag == "h1":
            tag = "h3"
        if tag == "a":
            href = re.search(r'href="([^"]+)"', m.group(0))
            url = html.unescape(href.group(1)) if href else ""
            return f'<a href="{url}" target="_blank" rel="noopener">' if url.startswith("http") else " "
        return f"<{tag}>"
    fragment = re.sub(r"<!--\s*Video\s*-->.*", "", fragment, flags=re.S)
    fragment = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", fragment, flags=re.S)
    fragment = re.sub(r"<br\s*/?>", "<br>", fragment, flags=re.I)
    fragment = re.sub(r"<(/?)([a-zA-Z0-9]+)(?:\s[^>]*)?>", repl, fragment)
    fragment = re.sub(r"<p>\s*</p>", " ", fragment)
    return fragment.strip()

def enrich(b):
    """Fetch detail page for contacts/rating; best-effort."""
    b.update({"phone": None, "whatsapp": None, "email": None, "website": None,
              "rating": None, "reviewsCount": 0})
    try:
        h = fetch_text(f"{BASE}/detail/{urllib.parse.quote(b['slug'])}")
    except Exception as e:
        print(f"  ! detail {b['slug']}: {e}", file=sys.stderr); return b
    m = re.search(r"<b>\s*(\d+(?:\.\d+)?)\s*</b>\s*<span class=\"text-muted\">\((\d+) critiques\)", h)
    if m:
        b["rating"], b["reviewsCount"] = float(m.group(1)), int(m.group(2))
    tels = re.findall(r'href="tel:([^"]+)"', h)
    tels = [t for t in tels if "77604069" not in t and "777604069" not in t]
    if tels: b["phone"] = html.unescape(tels[0]).strip()
    wa = re.findall(r'https://wa\.me/([^?"\s]+)', h)
    wa = [w for w in wa if w.strip("+") != "25377604069"]
    if wa: b["whatsapp"] = "+" + wa[0].lstrip("+")
    mails = [x for x in re.findall(r'mailto:([^"\s]+)', h) if "support@yellowdjibouti" not in x]
    if mails: b["email"] = html.unescape(mails[0]).strip()
    m = re.search(r'fi-globe.*?href="([^"]+)"', h, re.S)
    if m: b["website"] = html.unescape(m.group(1)).strip()
    m = re.search(r'<u>([^<]+)</u>', h)
    if m and clean(m.group(1)): b["address"] = clean(m.group(1))
    return b

def main():
    print("== homepage (category icons) ==")
    home = fetch_text(BASE + "/")
    icon_by_id = {}
    for m in re.finditer(r"category_id=(\d+)", home):
        window = home[m.start(): m.start() + 600]
        im = re.search(r"uploads/categories/([^\"' ]+)", window)
        if im:
            icon_by_id[int(m.group(1))] = im.group(1)

    print("== annuaire (categories) ==")
    ann = fetch_text(BASE + "/annuaire")
    categories = []
    seen = set()
    for m in re.finditer(r'data-category-id="(\d+)"[^>]*>\s*<span class="dropdown-item-label">([^<]+)</span>', ann):
        cid, name = int(m.group(1)), clean(m.group(2))
        if cid in seen: continue
        seen.add(cid)
        icon_file = icon_by_id.get(cid)
        categories.append({"id": cid, "name": name,
                           "icon": f"/assets/categories/{sanitize(icon_file)}" if icon_file else None,
                           "_iconUrl": f"{BASE}/uploads/categories/{icon_file}" if icon_file else None})
    categories.sort(key=lambda c: c["name"].lower())
    print(f"  {len(categories)} categories, {sum(1 for c in categories if c['icon'])} with icons")

    print("== annuaire (businesses: first page + load_more) ==")
    businesses, seen_slugs = [], set()
    for b in parse_cards(ann):
        if b["slug"] not in seen_slugs:
            seen_slugs.add(b["slug"]); businesses.append(b)
    page = 2
    while page <= 12:
        try:
            data = load_more(page)
        except Exception as e:
            print(f"  ! load_more page {page}: {e}", file=sys.stderr); break
        got = parse_cards(data.get("html", "") or "")
        new = [b for b in got if b["slug"] not in seen_slugs]
        for b in new: seen_slugs.add(b["slug"])
        businesses.extend(new)
        print(f"  page {page}: +{len(new)} (total {len(businesses)})")
        if not got or not data.get("hasMore", True) and len(new) == 0:
            break
        if data.get("nextPage") in (None, page) and not new:
            break
        page = data.get("nextPage") or page + 1
        if len(businesses) >= 135:
            break
    print(f"  {len(businesses)} businesses")

    print("== enriching detail pages (parallel) ==")
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        businesses = list(ex.map(enrich, businesses))

    print("== blog list + details ==")
    blog_html = fetch_text(BASE + "/blog")
    posts, seen_post = [], set()
    for m in re.finditer(r'href="https://yellowdjibouti\.com/blog/detail/(\d+)/([^"]+)"', blog_html):
        key = (m.group(1), m.group(2))
        if key in seen_post: continue
        seen_post.add(key)
        posts.append({"id": int(m.group(1)), "slug": urllib.parse.unquote(m.group(2)),
                      "url": f"{BASE}/blog/detail/{m.group(1)}/{m.group(2)}"})
    # pair each post url with nearby title/image/category/author/date in list html
    for p in posts:
        pos = blog_html.find(f"/blog/detail/{p['id']}/")
        window = blog_html[max(0, pos - 900): pos + 1400] if pos >= 0 else ""
        im = re.search(r"uploads/blogs/([^\"' ]+)", window)
        hs = re.findall(r"<h3[^>]*>\s*<a[^>]*>(.*?)</a>", window, re.S)
        p["title"] = clean(hs[-1]) if hs else p["slug"].replace("-", " ").title()
        emails = re.findall(r'class="[^"]*text-uppercase[^"]*"[^>]*>([^<]+)</a>', window)
        p["category"] = clean(emails[-1]) if emails else "Conseils et Ressources pour les Entreprises"
        p["imageUrl"] = f"{BASE}/uploads/blogs/{im.group(1)}" if im else ""
        p["author"] = ""
        p["date"] = ""
        for pat, key in [(r"([A-Za-zÉ. ]{3,40})\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}", "author"),
                         (r"\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}(?:,?\s*\d{4})?)\b", "date")]:
            mm = re.search(pat, clean(window))
            if mm: p[key] = clean(mm.group(1))
        try:
            h = fetch_text(p["url"])
            start = h.find('class="d-flex flex-wrap border-bottom')
            frag_start = h.find("<p><h1>", start) if start >= 0 else h.find("<h1>", h.find("blog-image-container"))
            frag_end = h.find("<!-- Video-->", frag_start)
            if frag_start >= 0 and frag_end > frag_start:
                p["contentHtml"] = sanitize_html(h[frag_start:frag_end])
            dm = re.search(r'fi-calendar-alt.*?<span>([^<]+)</span>', h, re.S)
            if dm: p["date"] = clean(dm.group(1))
            am = re.search(r'class="blog-detail".*?>([^<]{3,60})<', h, re.S)
        except Exception as e:
            print(f"  ! blog {p['id']}: {e}", file=sys.stderr); p["contentHtml"] = ""
        p.pop("url", None)
    print(f"  {len(posts)} posts")

    print("== downloading assets ==")
    static_assets = [
        ("assets/img/logo/yellowdjlogo2.png", "logo/yellowdjlogo2.png"),
        ("assets/img/logo/yellowdjlogo.png", "logo/yellowdjlogo.png"),
        ("assets/img/logo/apple-touch-icon-180x180.png", "logo/apple-touch-icon-180x180.png"),
        ("assets/img/logo/apple-touch-icon-114x114.png", "logo/apple-touch-icon-114x114.png"),
        ("assets/img/logo/apple-touch-icon-72x72.png", "logo/apple-touch-icon-72x72.png"),
        ("assets/img/logo/apple-touch-icon-60x60.png", "logo/apple-touch-icon-60x60.png"),
        ("assets/img/logo/favicon.png", "logo/favicon.png"),
        ("assets/img/hero/herrr.webp", "hero/herrr.webp"),
        ("assets/img/background/cta-gb-5.jpeg", "background/cta-gb-5.jpeg"),
        ("assets/img/business/new-2.jpeg", "business/new-2.jpeg"),
        ("assets/img/business/map-dj.png", "business/map-dj.png"),
        ("assets/img/about/01.jpg", "about/01.jpg"),
        ("assets/img/about/contact.jpeg", "about/contact.jpeg"),
        ("assets/img/pricing/icon-1.svg", "pricing/icon-1.svg"),
        ("assets/img/pricing/icon-3.svg", "pricing/icon-3.svg"),
        ("assets/img/pricing/icon-4.svg", "pricing/icon-4.svg"),
        ("assets/img/pricing/how-it-work.jpeg", "pricing/how-it-work.jpeg"),
    ]
    jobs = []
    for src, rel in static_assets:
        jobs.append((f"{BASE}/{src}", PUB / rel))
    for c in categories:
        if c.get("_iconUrl"):
            jobs.append((c["_iconUrl"], ROOT / "public" / c["icon"].lstrip("/")))
    for b in businesses:
        if b["imageUrl"]:
            fn = sanitize(urllib.parse.urlparse(b["imageUrl"]).path.rsplit("/", 1)[-1])
            b["image"] = f"/assets/uploads/{fn}"
            jobs.append((b["imageUrl"], PUB / "uploads" / fn))
        else:
            b["image"] = None
    for p in posts:
        if p["imageUrl"]:
            fn = sanitize(urllib.parse.urlparse(p["imageUrl"]).path.rsplit("/", 1)[-1])
            p["image"] = f"/assets/blogs/{fn}"
            jobs.append((p["imageUrl"], PUB / "blogs" / fn))
        else:
            p["image"] = None
    # Finder icon font (used as fi-* classes)
    jobs.append((f"{BASE}/assets/fonts/finder-iconsa5d4.woff", ROOT / "public" / "fonts" / "finder-icons.woff"))
    jobs.append((f"{BASE}/assets/fonts/finder-iconsa5d4.ttf", ROOT / "public" / "fonts" / "finder-icons.ttf"))
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        list(ex.map(lambda j: download(j[0], j[1]), jobs))
    print(f"  {len(jobs)} asset jobs")

    print("== extracting Finder icon CSS ==")
    css = fetch_text(BASE + "/assets/css/theme.min.css")
    i = css.find("@font-face")
    j = css.find(".fi-", i)
    # icon rules run to end of the fi block; grab from @font-face through last .fi-*:before rule
    last = css.rfind(":before{content:")
    end = css.find("}", last) + 1
    segment = css[i:end]
    segment = segment.replace("../fonts/finder-iconsa5d4.ttf?7648j3", "/fonts/finder-icons.ttf")
    segment = segment.replace("../fonts/finder-iconsa5d4.woff?7648j3", "/fonts/finder-icons.woff")
    segment = re.sub(r",\s*url\([^)]*\.svg[^)]*\)\s*format\(\"svg\"\)", "", segment)
    out_css = ROOT / "src" / "styles" / "finder-icons.css"
    out_css.parent.mkdir(parents=True, exist_ok=True)
    out_css.write_text("/* Finder icon font — extracted verbatim from yellowdjibouti.com/assets/css/theme.min.css (owner-requested replica) */\n" + segment, encoding="utf-8")
    print(f"  finder-icons.css: {out_css.stat().st_size} bytes")

    for c in categories: c.pop("_iconUrl", None)
    for b in businesses: b.pop("imageUrl", None)
    for p in posts: p.pop("imageUrl", None)

    (DATA / "categories.json").write_text(json.dumps(categories, ensure_ascii=False, indent=1), encoding="utf-8")
    (DATA / "businesses.json").write_text(json.dumps(businesses, ensure_ascii=False, indent=1), encoding="utf-8")
    (DATA / "posts.json").write_text(json.dumps(posts, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"DONE businesses={len(businesses)} categories={len(categories)} posts={len(posts)}")

if __name__ == "__main__":
    main()
