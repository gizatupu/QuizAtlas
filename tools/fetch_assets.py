"""Fetches landmark photos and blurbs from Wikipedia, plus flag images from flagcdn."""
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PUBLIC = os.path.join(ROOT, "public")
sys.path.insert(0, os.path.join(HERE, "data"))
from pois import POIS  # noqa: E402

UA = {
    "User-Agent": "Mozilla/5.0 (compatible; QuizAtlas/1.0; +https://example.com) educational-trivia",
    "Accept": "image/avif,image/webp,image/png,image/*,*/*;q=0.8",
    "Referer": "https://en.wikipedia.org/",
}


def get(url, binary=False, retries=3):
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=45) as r:
                return r.read() if binary else json.loads(r.read().decode("utf-8"))
        except Exception as exc:  # noqa: BLE001
            if attempt == retries - 1:
                print("  ! failed", url[:90], exc)
                return None
            time.sleep(1.5 * (attempt + 1))
    return None


def slug(s):
    s = s.encode("ascii", "ignore").decode()
    return re.sub(r"[^a-zA-Z0-9]+", "-", s).strip("-").lower()


def fetch_wiki(titles):
    out = {}
    for i in range(0, len(titles), 20):
        batch = titles[i:i + 20]
        params = urllib.parse.urlencode({
            "action": "query", "format": "json", "formatversion": "2",
            "prop": "pageimages|extracts", "piprop": "thumbnail|original",
            "pithumbsize": "640", "exintro": "1", "explaintext": "1",
            "redirects": "1", "titles": "|".join(batch),
        })
        data = get(f"https://en.wikipedia.org/w/api.php?{params}")
        if not data:
            continue
        norm = {n["to"]: n["from"] for n in data.get("query", {}).get("normalized", [])}
        redir = {r["to"]: r["from"] for r in data.get("query", {}).get("redirects", [])}
        for page in data.get("query", {}).get("pages", []):
            title = page.get("title")
            src = title
            if title in redir:
                src = redir[title]
            if src in norm:
                src = norm[src]
            thumb = (page.get("thumbnail") or {}).get("source") or (page.get("original") or {}).get("source")
            extract = (page.get("extract") or "").strip()
            out[src] = {"thumb": thumb, "extract": extract}
        time.sleep(0.4)
    return out


def main():
    os.makedirs(os.path.join(PUBLIC, "poi"), exist_ok=True)
    os.makedirs(os.path.join(PUBLIC, "flags"), exist_ok=True)
    titles = [p[0] for p in POIS]
    wiki = fetch_wiki(titles)
    print("wiki pages:", len(wiki))

    records = []
    for title, name, city, country, kind, famous in POIS:
        info = wiki.get(title, {})
        extract = info.get("extract", "")
        clean = re.sub(r"\s*\([^)]*\)", "", extract)
        clean = re.sub(r"\s*\[[^\]]*\]", "", clean)
        clean = re.sub(r"\s+", " ", clean).strip()
        sentences = re.split(r"(?<=[.!?])\s+", clean)
        blurb = ""
        for sentence in sentences[:3]:
            blurb = (blurb + " " + sentence).strip()
            if len(blurb) >= 95:
                break
        if len(blurb) > 200:
            blurb = blurb[:197].rsplit(" ", 1)[0] + "..."
        if blurb and not blurb.endswith("."):
            blurb += "."
        image = None
        thumb = info.get("thumb") or info.get("original")
        if thumb:
            fname = f"{slug(name)}.jpg"
            path = os.path.join(PUBLIC, "poi", fname)
            if not os.path.exists(path):
                blob = get(thumb, binary=True)
                if blob:
                    with open(path, "wb") as fh:
                        fh.write(blob)
            if os.path.exists(path):
                image = f"poi/{fname}"
        records.append({
            "name": name, "city": city, "country": country, "type": kind,
            "famous": bool(famous), "blurb": blurb, "image": image,
            "wiki": title,
        })
        print(f"  {name[:40]:42s} img={'yes' if image else 'NO':3s} {blurb[:60]}")

    with open(os.path.join(HERE, "data", "pois.json"), "w", encoding="utf-8") as fh:
        json.dump(records, fh, ensure_ascii=False, indent=1)

    # flags
    with open(os.path.join(HERE, "data", "countries_raw.json"), encoding="utf-8") as fh:
        raw = json.load(fh)
    codes = sorted({c["cca2"].lower() for c in raw if c.get("cca2")})
    for code in codes:
        path = os.path.join(PUBLIC, "flags", f"{code}.png")
        if os.path.exists(path):
            continue
        blob = get(f"https://flagcdn.com/w320/{code}.png", binary=True)
        if blob:
            with open(path, "wb") as fh:
                fh.write(blob)
    print("flags:", len(os.listdir(os.path.join(PUBLIC, "flags"))))


if __name__ == "__main__":
    main()
