#!/usr/bin/env python3
"""Fill empty blog contentHtml using the post-meta div as the start anchor
(articles use varying wrappers: <p><h1>..., <p><p>..., ...)."""
import json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from harvest import sanitize_html

BASE = "https://yellowdjibouti.com"
ROOT = Path(__file__).resolve().parent.parent

def fetch_text(url):
    url = urllib.parse.quote(url, safe=":/?&=#%+.-_~")
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read().decode("utf-8", "ignore")
        except Exception as e:
            print(f"  retry{attempt+1} {url[:70]}: {e}", file=sys.stderr); time.sleep(1.5 * (attempt + 1))
    return ""

def clean_html(frag):
    frag = sanitize_html(frag)
    frag = re.sub(r"<p>\s*<p>", "<p>", frag)
    frag = re.sub(r"</p>\s*</p>", "</p>", frag)
    frag = re.sub(r"(<p>\s*)+", "<p>", frag)
    return frag.strip()

def main():
    p = ROOT / "src" / "data" / "posts.json"
    posts = json.loads(p.read_text(encoding="utf-8"))
    for post in posts:
        if post.get("contentHtml"):
            continue
        h = fetch_text(f"{BASE}/blog/detail/{post['id']}/{post['slug']}")
        img_pos = h.find("blog-image-container")
        cal = h.find("fi-calendar-alt", img_pos if img_pos >= 0 else 0)
        start = -1
        if cal >= 0:
            close1 = h.find("</div>", cal)          # inner date div
            close2 = h.find("</div>", close1 + 6) if close1 >= 0 else -1  # outer meta div (HTML comment sits between)
            if close2 >= 0:
                start = close2 + len("</div>")
        end = h.find("<!-- Video-->", start) if start >= 0 else -1
        if start >= 0 and end > start:
            post["contentHtml"] = clean_html(h[start:end])
        print(f"blog {post['id']}: {len(post.get('contentHtml') or '')} chars")
        time.sleep(0.3)
    p.write_text(json.dumps(posts, ensure_ascii=False, indent=1), encoding="utf-8")

if __name__ == "__main__":
    main()
