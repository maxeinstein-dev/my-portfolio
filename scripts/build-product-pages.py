"""Builds the product pages (/prumo/, /stratega/, /rende/, /cuponomia/, /dockyard/) from content/products/*.json.

Run: python scripts/build-product-pages.py

For each product it writes <slug>/index.html (shared nav, sprite and footer taken from index.html, so the
chrome never drifts) and js/pages/<slug>-i18n.js (EN/PT texts used by js/page.js), and adds the page to
sitemap.xml. Edit the JSON, not the generated files.
"""
import json
import re
from datetime import date
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content" / "products"
ORDER = ["prumo", "stratega", "rende", "cuponomia", "dockyard"]
SITE = "https://maxsueleinstein.dev"

COMMON = {
    "en": {"backHome": "← BACK TO PORTFOLIO", "productMore": "/ MORE PROJECTS", "productMoreSgw": "SGW · CASE STUDY",
           "productTalk": "Want to talk about it?"},
    "pt": {"backHome": "← VOLTAR AO PORTFÓLIO", "productMore": "/ OUTROS PROJETOS", "productMoreSgw": "SGW · CASE",
           "productTalk": "Quer conversar sobre ele?"},
}


def chrome():
    home = (ROOT / "index.html").read_text(encoding="utf-8")
    cut = lambda start, end: home[home.index(start):home.index(end, home.index(start)) + len(end)]
    sprite = cut('  <svg class="sprite"', "  </svg>")
    header = cut('  <header class="nav">', "  </header>")
    footer = cut('  <footer class="footer">', "  </footer>")
    head_start = home.index('  <script async src="https://www.googletagmanager.com')
    head = home[head_start:home.index("  <link rel=\"preload\"")]
    for anchor in ["home", "about", "experience", "projects", "open-source", "contact"]:
        target = "/" if anchor == "home" else f"/#{anchor}"
        header = header.replace(f'href="#{anchor}"', f'href="{target}"')
        footer = footer.replace(f'href="#{anchor}"', f'href="{target}"')
    footer = footer.replace('<a class="text-link" href="/"><span data-i18n="backToTop">', '<a class="text-link" href="#top"><span data-i18n="backToTop">')
    return sprite, header, footer, head


def arrow():
    return '<svg><use href="#i-arrow"/></svg>'


def build(product, all_products):
    s = product["slug"]
    en, pt = {}, {}

    def key(name, value):
        k = f"{s}{name}"
        en[k], pt[k] = value["en"], value["pt"]
        return k

    def text(tag, name, value, cls=""):
        k = key(name, value)
        c = f' class="{cls}"' if cls else ""
        return f'<{tag}{c} data-i18n="{k}">{escape(value["en"])}</{tag}>'

    en["pageTitle"], pt["pageTitle"] = product["seo"]["title"]["en"], product["seo"]["title"]["pt"]
    en["pageDescription"], pt["pageDescription"] = product["seo"]["description"]["en"], product["seo"]["description"]["pt"]
    for k in COMMON["en"]:
        en[k], pt[k] = COMMON["en"][k], COMMON["pt"][k]

    actions = []
    for i, a in enumerate(product["actions"]):
        k = key(f"Action{i}", a["label"])
        cls = "btn btn-primary" if a.get("primary") else "btn btn-secondary"
        ext = "" if a["href"].startswith("/") else ' target="_blank" rel="noreferrer"'
        actions.append(f'<a class="{cls}" href="{a["href"]}"{ext}><span data-i18n="{k}">{escape(a["label"]["en"])}</span>{arrow()}</a>')

    notes = "".join(
        f'<p class="product-callout" data-i18n="{n["key"]}">{escape(n["en"])}</p>' for n in product.get("notes", [])
    )
    for n in product.get("notes", []):
        en[n["key"]], pt[n["key"]] = n["en"], n["pt"]

    chips = "".join(f'<li class="chip">{escape(c)}</li>' for c in product["chips"])
    status_cls = "project-status is-live" if product.get("live") else "project-status"

    hero = f'''    <section class="case-hero product-hero" aria-labelledby="product-title">
      <div class="container">
        <a class="text-link case-back reveal" href="/#projects"><span data-i18n="backHome">{COMMON["en"]["backHome"]}</span></a>
        <div class="product-hero-grid">
          <div class="product-hero-copy">
            <div class="product-top reveal"><span class="project-num">{product["num"]}</span><span class="{status_cls}"><i aria-hidden="true"></i>{text("span", "Status", product["status"])}</span></div>
            <p class="product-name reveal">{escape(product["name"])}</p>
            <p class="eyebrow reveal"><i aria-hidden="true"></i>{text("span", "Eyebrow", product["eyebrow"])}</p>
            {text("h1", "Title", product["title"], "case-title product-title reveal").replace("<h1 ", '<h1 id="product-title" ', 1)}
            {text("p", "Lead", product["lead"], "lead reveal")}
            <div class="actions reveal">{"".join(actions)}</div>
            {text("p", "Note", product["note"], "product-note reveal")}
            <div class="reveal">{notes}</div>
            <ul class="chips product-chips reveal" aria-label="Technologies" data-i18n-aria-label="technologiesLabel">{chips}</ul>
          </div>
          <div class="project-art product-art reveal" aria-hidden="true">
            <video class="loop" muted loop playsinline preload="none" disablepictureinpicture data-src="/assets/video/{s}-720.mp4" data-src-small="/assets/video/{s}-480.mp4" poster="/assets/img/loop-{s}-poster-440.webp" width="440" height="440"></video>
            <span class="fig">FIG. {product["num"][2:]} — {escape(product["name"].upper())}</span>
            <i class="x tl"></i><i class="x tr"></i><i class="x bl"></i><i class="x br"></i>
          </div>
        </div>
      </div>
    </section>'''

    showcase = ""
    if "showcase" in product:
        sc = product["showcase"]
        k = key("ShowcaseAlt", sc["alt"])
        showcase = f'''    <section class="section product-showcase" aria-label="Screenshot">
      <div class="container">
        <figure class="showcase reveal">
          <img src="/assets/img/{sc["image"]}-882.webp" srcset="/assets/img/{sc["image"]}-480.webp 480w, /assets/img/{sc["image"]}-882.webp 882w" sizes="(min-width: 1100px) 882px, 92vw" width="{sc["width"]}" height="{sc["height"]}" alt="{escape(sc["alt"]["en"])}" data-i18n-alt="{k}" loading="lazy" decoding="async">
        </figure>
      </div>
    </section>'''

    f = product["features"]
    items = []
    link_key = key("FeatureLink", f["linkLabel"]) if "linkLabel" in f else None
    for i, it in enumerate(f["items"]):
        title = text("h3", f"Feature{i}Title", it["title"])
        body = text("p", f"Feature{i}Text", it["text"])
        link = ""
        if it.get("link"):
            link = f'<a class="text-link" href="{it["link"]}" target="_blank" rel="noreferrer"><span data-i18n="{link_key}">{escape(f["linkLabel"]["en"])}</span>{arrow()}</a>'
        if f["style"] == "shots":
            alt = key(f"Feature{i}Alt", it["alt"])
            items.append(f'''<li class="shot-card reveal"><div class="shot-frame"><img src="/assets/img/{s}/en/{it["shot"]}.webp" data-src-en="/assets/img/{s}/en/{it["shot"]}.webp" data-src-pt="/assets/img/{s}/pt/{it["shot"]}.webp" width="390" height="844" alt="{escape(it["alt"]["en"])}" data-i18n-alt="{alt}" loading="lazy" decoding="async"></div>{title}{body}{link}</li>''')
        elif f["style"] == "steps":
            items.append(f'<li class="reveal">{text("b", f"Feature{i}Title", it["title"])}{text("span", f"Feature{i}Text", it["text"])}</li>')
        else:
            items.append(f'<li class="case-card reveal">{title}{body}{link}</li>')
    list_cls = {"shots": "shot-cards", "steps": "steps product-steps", "cards": "case-cards"}[f["style"]]
    features = f'''    <section class="section paper" aria-labelledby="features-title">
      <div class="container">
        <header class="section-header reveal">
          <p class="eyebrow"><i aria-hidden="true"></i>{text("span", "FeaturesIndex", f["index"])}</p>
          {text("h2", "FeaturesTitle", f["title"]).replace("<h2 ", '<h2 id="features-title" ', 1)}
        </header>
        <{"ol" if f["style"] == "steps" else "ul"} class="{list_cls}">{"".join(items)}</{"ol" if f["style"] == "steps" else "ul"}>
      </div>
    </section>'''

    b = product["built"]
    built_items = "".join(
        f'<li class="case-card reveal">{text("h3", f"Built{i}Title", it["title"])}{text("p", f"Built{i}Text", it["text"])}</li>'
        for i, it in enumerate(b["items"])
    )
    built_text = text("p", "BuiltText", b["text"], "lead") if "text" in b else ""
    built = f'''    <section class="section" aria-labelledby="built-title">
      <div class="container">
        <header class="section-header reveal">
          <p class="eyebrow"><i aria-hidden="true"></i>{text("span", "BuiltIndex", b["index"])}</p>
          {text("h2", "BuiltTitle", b["title"]).replace("<h2 ", '<h2 id="built-title" ', 1)}
          {built_text}
        </header>
        <ul class="case-cards">{built_items}</ul>
      </div>
    </section>'''

    run = ""
    if "run" in product:
        r = product["run"]
        run = f'''    <section class="section paper" aria-labelledby="run-title">
      <div class="container case-split">
        <header class="section-header reveal">
          <p class="eyebrow"><i aria-hidden="true"></i>{text("span", "RunIndex", r["index"])}</p>
          {text("h2", "RunTitle", r["title"]).replace("<h2 ", '<h2 id="run-title" ', 1)}
          {text("p", "RunText", r["text"], "lead")}
        </header>
        <div class="reveal">
          <pre class="code-block"><code>{escape(r["code"])}</code></pre>
          {text("p", "RunAfter", r["after"], "product-note")}
        </div>
      </div>
    </section>'''

    extra = ""
    if "footnote" in product or "privacy" in product:
        fn = text("p", "Footnote", product["footnote"], "lead") if "footnote" in product else ""
        pv = ""
        if "privacy" in product:
            k = key("Privacy", product["privacy"]["label"])
            pv = f'<a class="text-link" href="{product["privacy"]["href"]}"><span data-i18n="{k}">{escape(product["privacy"]["label"]["en"])}</span>{arrow()}</a>'
        extra = f'''    <section class="section product-footnote" aria-label="About this project">
      <div class="container case-split reveal">{fn}<div>{pv}</div></div>
    </section>'''

    more_links = []
    for other in all_products:
        if other["slug"] == s:
            continue
        more_links.append(f'<a class="more-link" href="/{other["slug"]}/"><small>{other["num"]}</small><span>{escape(other["name"])}</span>{arrow()}</a>')
    more_links.append(f'<a class="more-link" href="/sgw/"><small>CASE</small><span data-i18n="productMoreSgw">{COMMON["en"]["productMoreSgw"]}</span>{arrow()}</a>')
    more = f'''    <section class="contact product-more" aria-labelledby="more-title">
      <div class="container">
        <p id="more-title" class="eyebrow eyebrow-light"><i aria-hidden="true"></i><span data-i18n="productMore">{COMMON["en"]["productMore"]}</span></p>
        <nav class="more-links" aria-labelledby="more-title">{"".join(more_links)}</nav>
        <div class="product-talk"><p class="case-cta" data-i18n="productTalk">{COMMON["en"]["productTalk"]}</p>
          <div class="actions"><a class="btn btn-ink" href="mailto:maxsueleinstein.dev@gmail.com"><span data-i18n="emailButton">SEND EMAIL</span>{arrow()}</a><a class="btn btn-outline-light" href="https://linkedin.com/in/maxsuel-einstein" target="_blank" rel="noreferrer"><span>LINKEDIN</span>{arrow()}</a></div>
        </div>
      </div>
    </section>'''

    return en, pt, "\n\n".join(x for x in [hero, showcase, features, built, run, extra, more] if x)


def page(product, body, sprite, header, footer, head):
    s = product["slug"]
    url = f"{SITE}/{s}/"
    seo = product["seo"]
    return f'''<!doctype html>
<!-- generated by scripts/build-product-pages.py from content/products/{s}.json: edit the JSON, not this file -->
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="{escape(seo["description"]["en"])}">
  <meta name="theme-color" content="#070b13">
  <title>{escape(seo["title"]["en"])}</title>
{head}  <link rel="stylesheet" href="/styles.css">
  <script type="module" src="/js/page.js"></script>
  <link rel="canonical" href="{url}" />
  <meta name="robots" content="index, follow" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Maxsuel Einstein" />
  <meta property="og:url" content="{url}" />
  <meta property="og:title" content="{escape(seo["title"]["en"])}" />
  <meta property="og:description" content="{escape(seo["description"]["en"])}" />
  <meta property="og:image" content="{SITE}/assets/og/{s}.jpg" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="{escape(product["name"] + ": " + product["title"]["en"])}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="{SITE}/assets/og/{s}.jpg" />
  <meta name="twitter:image:alt" content="{escape(product["name"] + ": " + product["title"]["en"])}" />
</head>
<body data-page="{s}" id="top">
{sprite}

  <a class="skip-link" href="#content" data-i18n="skipLink">Skip to content</a>

{header}

  <main id="content">
{body}
  </main>

{footer}
</body>
</html>
'''


def update_sitemap(slugs):
    path = ROOT / "sitemap.xml"
    xml = path.read_text(encoding="utf-8")
    today = date.today().isoformat()
    for s in slugs:
        loc = f"{SITE}/{s}/"
        if loc not in xml:
            xml = xml.replace("</urlset>", f"  <url>\n    <loc>{loc}</loc>\n    <lastmod>{today}</lastmod>\n  </url>\n</urlset>")
    path.write_text(xml, encoding="utf-8")


def main():
    products = [json.loads((CONTENT / f"{s}.json").read_text(encoding="utf-8")) for s in ORDER]
    sprite, header, footer, head = chrome()
    for p in products:
        en, pt, body = build(p, products)
        out = ROOT / p["slug"]
        out.mkdir(exist_ok=True)
        (out / "index.html").write_text(page(p, body, sprite, header, footer, head), encoding="utf-8")
        js = ROOT / "js" / "pages" / f"{p['slug']}-i18n.js"
        js.write_text(
            f"// generated by scripts/build-product-pages.py from content/products/{p['slug']}.json\n"
            f"export const pageTranslations = {json.dumps({'en': en, 'pt-BR': pt}, ensure_ascii=False, indent=2)};\n",
            encoding="utf-8",
        )
        print(f"{p['slug']}/index.html  {len(en)} keys")
    update_sitemap(ORDER)


if __name__ == "__main__":
    main()
