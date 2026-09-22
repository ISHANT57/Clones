#!/usr/bin/env python3
"""Extract page content from the HTTrack mirror into clean JSON for the Next.js app.

The mirrored pages were rendered by the original Next.js/Drupal site and embed
their CMS payload in <script id="__NEXT_DATA__">. This script reads that payload,
normalises every CMS component ("bundle") into a small generic block shape and
writes:

  src/content/site.json          header menu, footer menu, socials, disclaimer
  src/content/pages/<route>.json one file per page ("index" for the home page)
  src/content/manifest.json      list of routes that exist in the app
  public/mirror/...              local copies of assets that were mirrored

Usage: python3 scripts/extract.py [path/to/www.lamborghini.com]
"""
import glob
import json
import os
import re
import shutil
import sys
from html import escape
from html.parser import HTMLParser
from urllib.parse import unquote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIRROR = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
    os.path.dirname(ROOT), "lamborghini-mirror", "www.lamborghini.com")
LOCALE = "en-en"
ORIGIN = "https://www.lamborghini.com"
OUT = os.path.join(ROOT, "src", "content")
PUBLIC = os.path.join(ROOT, "public")

# Components that only carry CSS overrides, tracking or third-party iframes.
SKIP_BUNDLES = {"freeHtml", "modularAccordion", "floatingMenuButton", "lightConfigurator",
                "3dViewer", "augmentedReality", "popupIframe", "iframe"}
# Keys that hold nested component lists.
CHILD_KEYS = ["hbSlide", "hbSlideObjects", "subElements", "slide", "objects", "itemModelChooser",
              "texts", "media", "videos", "drivingDynFeaturesObj", "connectedCarFeatures",
              "technicalSpecItems", "items", "video"]
MEDIA_BUNDLES = {"imageObject", "videoObject"}

translations = {}
routes = set()

ALLOWED_TAGS = {"p", "br", "strong", "b", "em", "i", "u", "a", "ul", "ol", "li", "h2", "h3", "h4",
                "span", "sup", "sub", "blockquote"}
DROP_CONTENT = {"script", "style", "iframe", "object", "embed", "noscript", "template"}


class Sanitizer(HTMLParser):
    """Allowlist HTML sanitizer for CMS rich text (the site renders it with dangerouslySetInnerHTML)."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        if tag in DROP_CONTENT:
            self.skip += 1
        if self.skip or tag not in ALLOWED_TAGS:
            return
        if tag == "a":
            href = dict(attrs).get("href") or ""
            if re.match(r"\s*(javascript|data|vbscript):", href, re.I):
                href = "#"
            href = link(href) or "#"
            ext = ' target="_blank" rel="noopener noreferrer"' if href.startswith("http") else ""
            self.out.append(f'<a href="{escape(href)}"{ext}>')
        else:
            self.out.append(f"<{tag}>")

    def handle_endtag(self, tag):
        if tag in DROP_CONTENT:
            self.skip = max(0, self.skip - 1)
            return
        if not self.skip and tag in ALLOWED_TAGS and tag != "br":
            self.out.append(f"</{tag}>")

    def handle_data(self, data):
        if not self.skip:
            self.out.append(escape(data, quote=False))


def sanitize(html):
    if not html or "<" not in html:
        return html
    s = Sanitizer()
    s.feed(html)
    s.close()
    return "".join(s.out).strip()


def next_data(path):
    with open(path, encoding="utf-8", errors="ignore") as f:
        html = f.read()
    m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', html, re.S)
    return json.loads(m.group(1)) if m else None


def page_files():
    """Mirror file -> app route. HTTrack left many complete pages with a .tmp suffix."""
    files = {os.path.join(MIRROR, f"{LOCALE}.html"): "/"}
    for pattern in ["models.html", "models/**/*.html*", "news.html", "news/*.html*"]:
        for f in glob.glob(os.path.join(MIRROR, LOCALE, pattern), recursive=True):
            rel = os.path.relpath(f, os.path.join(MIRROR, LOCALE))
            rel = re.sub(r"\.html(\.tmp)?$", "", rel)
            files[f] = "/" + rel
    return files


def tr(text):
    """Resolve {{translation-key}} placeholders left in CMS labels."""
    if not isinstance(text, str):
        return text
    return re.sub(r"\{\{([^}]+)\}\}", lambda m: translations.get(m.group(1), ""), text).strip()


def asset(url):
    """Serve mirrored assets locally, everything else from the origin."""
    if not url:
        return None
    if url.startswith("http"):
        return url
    local = os.path.join(MIRROR, unquote(url).lstrip("/"))
    if os.path.isfile(local):
        dest = os.path.join(PUBLIC, "mirror", unquote(url).lstrip("/"))
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        if not os.path.exists(dest):
            shutil.copyfile(local, dest)
        return "/mirror" + url
    return ORIGIN + url


def link(url):
    """Rewrite CMS links: pages we render stay internal, the rest go to the live site."""
    if not url:
        return None
    if url.startswith("#") or url.startswith("mailto:") or url.startswith("tel:"):
        return url
    if url.startswith("http"):
        return url
    if url.startswith("/sites/"):
        return asset(url)
    path, _, query = url.partition("?")
    if path == f"/{LOCALE}" or path.startswith(f"/{LOCALE}/"):
        local = path[len(LOCALE) + 1:] or "/"
        if local in routes:
            return local
    return ORIGIN + url


def labels(o):
    out = {}
    for group in ("labels", "labelsLong"):
        for item in o.get(group) or []:
            v = item.get("value")
            if isinstance(v, list):
                v = [x for x in v if isinstance(x, str)]
                v = " ".join(v) if item["key"] != "paragraph_extended" else v
            if isinstance(v, str):
                v = sanitize(tr(v))
            else:
                v = [sanitize(tr(x)) for x in v]
            if item["key"] == "paragraph_extended" and isinstance(v, str):
                v = [v]
            out[item["key"]] = v
    return out


def image(o):
    d = o.get("desktop") or {}
    if not d.get("url"):
        return None
    m = o.get("mobile") or {}
    num = lambda x: int(x) if x and str(x).isdigit() else None
    return {"src": asset(d["url"]), "mobile": asset(m.get("url")) if m.get("url") else None,
            "alt": tr(d.get("alt") or ""), "w": num(d.get("width")), "h": num(d.get("height"))}


def cta(o):
    label = labels(o).get("title_primary")
    url = (o.get("url") or {}).get("url")
    if not label or not url:
        return None  # modal buttons (dealer forms) have no destination outside the original app
    href = link(url)
    target = ((o.get("linkTarget") or {}).get("value") or [None])[0]
    style = ((o.get("ctaStyleFacelift") or {}).get("value") or ["primary"])[0]
    return {"label": label, "href": href, "external": href.startswith("http") or target == "_blank",
            "style": style}


def val(o, key):
    v = o.get(key)
    if isinstance(v, dict):
        v = v.get("value")
    if isinstance(v, list):
        v = v[0] if v else None
    return v


def node(o):
    b = o.get("bundle")
    if b in SKIP_BUNDLES:
        return None
    if b == "pageNews":  # news teaser inside a newsList
        basics = next((e for e in o.get("elements", []) if e.get("bundle") == "newsBasics"), {})
        n = node(basics) or {}
        url = next((u["url"] for u in o.get("urls", []) if u.get("active")), None)
        n.update(type="newsCard", href=link(url),
                 date=((o.get("dateTime") or {}).get("value") or {}).get("dateFormatted"),
                 ts=((o.get("dateTime") or {}).get("value") or {}).get("timestamp"))
        n.pop("ctas", None)
        return n

    n = {"type": b}
    L = labels(o)
    for src, dst in [("title_primary", "title"), ("title_secondary", "subtitle"),
                     ("paragraph", "text"), ("paragraph_extended", "textExtended"),
                     ("news_label", "label"), ("value", "value"), ("unit", "unit")]:
        if L.get(src):
            n[dst] = L[src]
    if b == "paragraphs" and "<style" in (n.get("text") or ""):
        return None

    images = []
    if b == "imageObject":
        img = image(o)
        images += [img] if img else []
    for key in ("image", "images"):
        for i in o.get(key) or []:
            img = image(i)
            if img:
                images.append(img)
    ctas = [c for c in (cta(c) for c in o.get("callToActions") or []) if c]

    smart = o.get("smartText")
    if smart:
        s = node(smart) or {}
        for k in ("title", "subtitle", "text"):
            if s.get(k) and not n.get(k):
                n[k] = s[k]
        ctas += s.get("ctas", [])

    specs = []
    for key in ("keyValueUniqueKey", "keyValueLong"):
        for kv in o.get(key) or []:
            v = " ".join(x for x in kv.get("value") or [] if isinstance(x, str))
            specs.append({"k": tr(kv["key"]), "v": tr(v)})
    if val(o, "title") and not n.get("title"):
        n["title"] = val(o, "title")
    points = [val(t, "value") for t in o.get("textsFormatted") or []]
    if points:
        n["points"] = points

    for key in ("url",):
        if isinstance(o.get(key), dict) and o[key].get("url") and b != "ctaObject":
            n["href"] = link(o[key]["url"])
    if isinstance(o.get("audioFile"), dict):
        n["audio"] = asset(o["audioFile"].get("url"))
    dt = (o.get("dateTime") or {}).get("value")
    if isinstance(dt, dict):
        n["date"] = dt.get("dateFormatted")
    style = val(o, "bannerStyle") or val(o, "cardStyle") or val(o, "textAndCtaPosition")
    if style:
        n["variant"] = style
    if o.get("tags"):
        n["tags"] = [t["name"]["value"][0] for t in o["tags"] if not t.get("notShowed")]

    children = []
    for key in CHILD_KEYS:
        v = o.get(key)
        if isinstance(v, dict):
            v = [v]
        for c in v or []:
            if isinstance(c, dict) and c.get("bundle"):
                cn = node(c)
                if cn:
                    children.append(cn)

    # Flatten helper objects into their parent: media becomes the parent's images,
    # a textsObject contributes its titles/CTAs and its images become a logo.
    items = []
    for c in children:
        if c["type"] in MEDIA_BUNDLES:
            if c["type"] == "videoObject":
                n["video"] = True  # images are only poster frames, often blank
            images += c.get("images", [])
        elif c["type"] == "textsObject":
            for k in ("title", "subtitle", "text"):
                if c.get(k) and not n.get(k):
                    n[k] = c[k]
            ctas += c.get("ctas", [])
            if c.get("images"):
                n["logo"] = c["images"][0]
        else:
            items.append(c)

    if images:
        n["images"] = images
    if ctas:
        n["ctas"] = ctas
    if specs:
        n["specs"] = specs
    if items:
        n["items"] = items
    return n


def menu(values):
    out = []
    for v in values or []:
        if not v.get("enabled", True):
            continue
        ext = v.get("extended_data") or {}
        item = {"title": v["title"], "href": link(v["url"])}
        imgs = [image(i) for i in ext.get("images") or []]
        if imgs and imgs[0]:
            item["image"] = imgs[0]
        specs = [{"k": kv["key"], "v": " ".join(kv["value"])} for kv in ext.get("keyValueLong") or []]
        if specs:
            item["specs"] = specs
        if v.get("children"):
            item["children"] = menu(v["children"])
        out.append(item)
    return out


def main():
    global translations
    files = page_files()
    routes.update(files.values())
    home = next_data(os.path.join(MIRROR, f"{LOCALE}.html"))["props"]["pageProps"]["data"]
    translations = {t["key"]: t["value"] for t in home["commons"]["translations"]}

    shutil.rmtree(os.path.join(OUT, "pages"), ignore_errors=True)
    shutil.rmtree(os.path.join(PUBLIC, "mirror"), ignore_errors=True)
    os.makedirs(os.path.join(OUT, "pages"), exist_ok=True)

    header = home["commonElements"]["header"]
    footer = home["commonElements"]["footer"]
    foot_menus = {m["bundle"]: m["values"] for m in footer["menus"]}
    disclaimer = next((labels(s).get("paragraph") for s in footer["subElements"]
                       if s["bundle"] == "customDisclaimer"), None)
    site = {
        "logo": asset(header["imageDesktop"]["url"]),
        "menu": menu(next(m["values"] for m in header["menus"] if m["bundle"] == "mainMenuLeft")),
        "footerMenu": menu(foot_menus.get("menuFooter")),
        "social": menu(foot_menus.get("menuSocial")),
        # FOOTER_YEAR is replaced client-side on the original site.
        "footerNote": sanitize(((footer.get("body") or {}).get("value") or "").replace("FOOTER_YEAR", "2026")),
        "disclaimer": disclaimer,
    }

    news = []
    written = []
    for path, route in sorted(files.items(), key=lambda x: x[1]):
        d = next_data(path)
        if not d:
            print("skip (no data):", path)
            continue
        data = d["props"]["pageProps"]["data"]
        seo = ((data.get("elementsOut") or {}).get("seoData") or {}).get("metatags") or {}
        blocks = [b for b in (node(e) for e in data.get("elements") or []) if b]
        page = {
            "route": route,
            "kind": data.get("bundle"),
            "title": seo.get("title") or "Lamborghini",
            "description": seo.get("description"),
            "ogImage": asset((seo.get("og") or {}).get("image")),
            "date": ((data.get("dateTime") or {}).get("value") or {}).get("dateFormatted"),
            "disclaimer": sanitize(data.get("disclaimerBanner")),
            "blocks": blocks,
        }
        if data.get("bundle") == "pageNews":
            basics = next((b for b in blocks if b["type"] == "newsBasics"), {})
            news.append({"type": "newsCard", "href": route, "title": basics.get("title"),
                         "text": basics.get("text"), "label": basics.get("label"),
                         "images": basics.get("images", [])[:1], "date": page["date"],
                         "ts": ((data.get("dateTime") or {}).get("value") or {}).get("timestamp") or 0})
        name = "index" if route == "/" else route.strip("/").replace("/", "__")
        with open(os.path.join(OUT, "pages", name + ".json"), "w") as f:
            json.dump(page, f, ensure_ascii=False, indent=1)
        written.append(route)

    # Hero slides that only had a (non-mirrorable) video get the linked page's share image.
    og = {}
    for route in written:
        name = "index" if route == "/" else route.strip("/").replace("/", "__")
        with open(os.path.join(OUT, "pages", name + ".json")) as f:
            og[route] = json.load(f)["ogImage"]
    for route in written:
        name = "index" if route == "/" else route.strip("/").replace("/", "__")
        fp = os.path.join(OUT, "pages", name + ".json")
        with open(fp) as f:
            page = json.load(f)
        changed = False
        for b in page["blocks"]:
            for slide in b.get("items", []) if b["type"] == "heroBanner" else []:
                if not slide.pop("video", False) and slide.get("images"):
                    continue
                href = next((c["href"] for c in slide.get("ctas", []) if c["href"] in og), None)
                src = og[href] if href and og[href] else page["ogImage"]
                if src:
                    slide["images"] = [{"src": src, "mobile": None, "alt": slide.get("subtitle") or "",
                                        "w": 1200, "h": 630}]
                changed = True
        if changed:
            with open(fp, "w") as f:
                json.dump(page, f, ensure_ascii=False, indent=1)
    asset("/sites/it-en/files/DAM/lamborghini/404/404-image.jpg")

    # The mirrored /news page only lists 7 items (the rest loaded via API);
    # replace its list with every article we have.
    news.sort(key=lambda n: n["ts"], reverse=True)
    news_page = os.path.join(OUT, "pages", "news.json")
    with open(news_page) as f:
        page = json.load(f)
    for b in page["blocks"]:
        if b["type"] == "newsList":
            b["items"] = news
    with open(news_page, "w") as f:
        json.dump(page, f, ensure_ascii=False, indent=1)

    with open(os.path.join(OUT, "site.json"), "w") as f:
        json.dump(site, f, ensure_ascii=False, indent=1)
    with open(os.path.join(OUT, "manifest.json"), "w") as f:
        json.dump(sorted(written), f, indent=1)
    print(f"pages: {len(written)}, news: {len(news)}")


if __name__ == "__main__":
    main()
