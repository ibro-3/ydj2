#!/usr/bin/env python3
"""Gallery pass (fixed): detail pages embed gallery photos as uploads/galerie
or relative galerie/ paths. Tries each plausible absolute URL variant."""
import concurrent.futures, html, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from harvest import sanitize  # noqa: E402
from enrich2 import fetch_text  # noqa: E402

BASE = "https://yellowdjibouti.com"
ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public" / "assets" / "uploads"

def fetch_bytes(url):
    url = urllib.parse.quote(url, safe=":/?&=#%+.-_~")
    for attempt in range(2):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=30) as r:
                data = r.read()
                if len(data) > 500:
                    return data
        except Exception:
            time.sleep(0.8)
    return None

def candidates_for(h, slug, main_image):
    main_base = sanitize(Path(urllib.parse.urlparse(main_image or "").path).name) if main_image else ""
    out = []
    for src in re.findall(r'<img[^>]+src="([^"]+)"', h):
        src = html.unescape(src).strip()
        if "categories/" in src:
            continue
        path = urllib.parse.urlparse(src).path
        base = sanitize(Path(path).name)
        if not base or base == main_base:
            continue
        is_gallery = "galerie" in path or "gallery" in path
        is_upload = src.startswith(BASE + "/uploads/")
        if not (is_gallery or is_upload):
            continue
        if src.startswith("http"):
            variants = [src]
        else:
            p = src.lstrip("/")
            variants = [f"{BASE}/{p}", urllib.parse.urljoin(f"{BASE}/detail/{slug}", src)]
        out.append((base, variants))
    # dedupe by basename, keep order
    seen, uniq = set(), []
    for base, variants in out:
        if base not in seen:
            seen.add(base); uniq.append((base, variants))
    return uniq[:6]

def work(b):
    h = fetch_text(f"{BASE}/detail/{b['slug']}")
    if not h:
        return b
    gallery = []
    for base, variants in candidates_for(h, b["slug"], b.get("image")):
        fn = f"{b['slug']}-{base}"
        dest = PUB / fn
        data = None
        if dest.exists() and dest.stat().st_size > 500:
            data = dest.read_bytes()
        else:
            for url in variants:
                data = fetch_bytes(url)
                if data:
                    break
        if data:
            PUB.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
            gallery.append(f"/assets/uploads/{fn}")
    if gallery:
        b["gallery"] = gallery
    return b

def main():
    p = ROOT / "src" / "data" / "businesses.json"
    businesses = json.loads(p.read_text(encoding="utf-8"))
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:
        businesses = list(ex.map(work, businesses))
    p.write_text(json.dumps(businesses, ensure_ascii=False, indent=1), encoding="utf-8")
    with_gallery = [(b["slug"], len(b.get("gallery", []))) for b in businesses if b.get("gallery")]
    print("DONE galleries:", with_gallery)

if __name__ == "__main__":
    main()
