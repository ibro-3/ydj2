#!/usr/bin/env python3
"""Second enrichment pass: hours, socials, coordinates, gallery photos, district.
Adds district/hours/socials/gallery/coords to businesses.json (best-effort)."""
import concurrent.futures, html, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from harvest import clean, download, sanitize  # noqa: E402

BASE = "https://yellowdjibouti.com"
ROOT = Path(__file__).resolve().parent.parent
PUB_UPLOADS = ROOT / "public" / "assets" / "uploads"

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

def derive_district(address):
    parts = [p.strip() for p in (address or "").split(",") if p.strip()]
    skip = {"djibouti", "djibouti ville", "djibouti-ville", "ville de djibouti"}
    rest = [p for p in parts if p.lower() not in skip]
    if rest:
        return rest[0][:48]
    return parts[0][:48] if parts else "Djibouti"

def parse_hours(h):
    for m in re.finditer(r"fi-clock", h):
        seg = h[m.start(): m.start() + 1400]
        text = html.unescape(re.sub(r"<br\s*/?>", "\n", seg, flags=re.I))
        text = re.sub(r"</(li|p|div|span)>", "\n", text, flags=re.I)
        lines = [clean(x) for x in text.split("\n")]
        lines = [ln for ln in lines if ln and ":" in ln]
        joined = " ".join(lines)
        if re.search(r"(lun|mar|mer|jeu|ven|sam|dim|7j|24h|heures|ouvert)", joined, re.I):
            return lines[:7]
    return []

def parse_socials(h):
    out = {}
    patterns = {
        "facebook": r"https://(?:www\.)?facebook\.com/(?!sharer)[^\"'\s<>]+",
        "instagram": r"https://(?:www\.)?instagram\.com/[^\"'\s<>]+",
        "linkedin": r"https://(?:www\.)?linkedin\.com/(?!sharing)[^\"'\s<>]+",
        "x": r"https://(?:x|twitter)\.com/[^\"'\s<>]+",
    }
    excluded = ("yellowdjibouti", "61564656153070")
    for key, pat in patterns.items():
        for url in re.findall(pat, h):
            url = html.unescape(url).rstrip("/.,")
            if any(x in url for x in excluded):
                continue
            out[key] = url
            break
    return out

def parse_coords(h):
    for pat in (r"[?&@]q=(-?\d{1,3}\.\d{4,}),(-?\d{1,3}\.\d{4,})",
                r"@(-?\d{1,3}\.\d{4,}),(-?\d{1,3}\.\d{4,})",
                r'"lat(?:itude)?"\s*:\s*(-?\d{1,3}\.\d{4,})[^0-9]{0,40}"?lng[^0-9]{0,20}(-?\d{1,3}\.\d{4,})',
                r"data-lat[^0-9-]*(-?\d{1,3}\.\d{4,})[^0-9-]*data-lng[^0-9-]*(-?\d{1,3}\.\d{4,})"):
        m = re.search(pat, h, re.I)
        if m:
            try:
                lat, lng = float(m.group(1)), float(m.group(2))
                if -90 <= lat <= 90 and -180 <= lng <= 180:
                    return {"lat": lat, "lng": lng}
            except ValueError:
                pass
    return None

def parse_gallery(h, main_image):
    main_name = sanitize(Path(urllib.parse.urlparse(main_image or "").path).name) if main_image else ""
    urls = []
    for u in re.findall(r'https://yellowdjibouti\.com/uploads/(?!categories/)([^"\']+)', h):
        fn = sanitize(urllib.parse.urlparse(u).path.rsplit("/", 1)[-1])
        if fn and fn != main_name and u not in urls:
            urls.append(u)
    gallery = []
    for u in urls[:6]:
        fn = sanitize(urllib.parse.urlparse(u).path.rsplit("/", 1)[-1])
        download(u, PUB_UPLOADS / fn)
        dest = PUB_UPLOADS / fn
        if dest.exists() and dest.stat().st_size > 0:
            gallery.append(f"/assets/uploads/{fn}")
    return gallery

def work(b):
    b["district"] = derive_district(b.get("address", ""))
    b.setdefault("hours", []); b.setdefault("socials", {}); b.setdefault("gallery", []); b.setdefault("coords", None)
    h = fetch_text(f"{BASE}/detail/{b['slug']}")
    if h:
        hours = parse_hours(h)
        if hours: b["hours"] = hours
        socials = parse_socials(h)
        if socials: b["socials"] = socials
        coords = parse_coords(h)
        if coords: b["coords"] = coords
        gallery = parse_gallery(h, b.get("image"))
        if gallery: b["gallery"] = gallery
    return b

def main():
    p = ROOT / "src" / "data" / "businesses.json"
    businesses = json.loads(p.read_text(encoding="utf-8"))
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:
        businesses = list(ex.map(work, businesses))
    p.write_text(json.dumps(businesses, ensure_ascii=False, indent=1), encoding="utf-8")
    print("DONE",
          "hours", sum(1 for b in businesses if b.get("hours")),
          "socials", sum(1 for b in businesses if b.get("socials")),
          "coords", sum(1 for b in businesses if b.get("coords")),
          "gallery", sum(1 for b in businesses if b.get("gallery")),
          "districts", len(set(b.get("district") for b in businesses)))

if __name__ == "__main__":
    main()
