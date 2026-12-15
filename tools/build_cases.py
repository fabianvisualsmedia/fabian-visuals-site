#!/usr/bin/env python3
"""Erzeugt die Kundenseiten (projekt-<id>.html) aus den Projekt-Bündeln in index.html.

Quelle der Wahrheit sind die <article class="tile bundle"> Karten in index.html:
Reihenfolge, Clips, Formate, Labels und Logos werden von dort übernommen.
Texte (Beschreibung, Leistungen) stehen unten in CASES.

Aufruf:  python3 tools/build_cases.py
"""
import html
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from site_parts import nav_drop, menu_svc, footer_col  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

CASES = {
    'fouza': {
        'kicker': 'Musikvideo-Projekte',
        'lede': 'Musikvideos für den Künstler FOUZA: von der Studio-Session über Rheinufer und Parkdeck bis zum Porsche-Shoot. Jede Szene mit eigener Bildsprache, aber unverkennbar ein Künstler.',
        'services': ['Konzept & Look', 'Dreh', 'Schnitt', 'Color Grading'],
    },
    'zaves': {
        'kicker': 'Brand Film & Launch',
        'lede': 'Brand Film und Launch-Content für ZAVES. Ein Keeper, ein leeres Stadion, Flutlicht: daraus sind Trailer, Szenen und Social Reels für den Launch entstanden.',
        'services': ['Brand Film', 'Trailer', 'Social Reel', 'Color Grading'],
        'stats': [{'n': 200000, 'label': 'Aufrufe'}, {'n': 2, 'label': 'Reels, mehr hat es dafür nicht gebraucht'}],
    },
    'hyrox': {
        'kicker': 'Event-Recap',
        'lede': 'Event-Recap für HYROX × EDEKA. Tempo, Energie und Emotionen des Wettkampfs, geschnitten als dynamischer Recap für Social Media.',
        'services': ['Eventfilm', 'Recap', 'Social Cut'],
        'stats': [{'n': 25000, 'label': 'Instagram-Abonnenten des Creators, mit dem das Video entstanden ist'}],
    },
    'onestudio': {
        'kicker': 'Pilates & Training',
        'lede': 'Content für One Studio: das Training in Szene gesetzt und das Studio als Tour erzählt, damit neue Mitglieder schon vor dem ersten Besuch wissen, was sie erwartet.',
        'services': ['Imagefilm', 'Reel', 'Captions'],
        'stats': [{'n': 200000, 'suffix': '+', 'label': 'Instagram-Aufrufe'}, {'n': 600, 'label': 'Instagram-Abonnenten'}],
    },
    'oace': {
        'kicker': 'Apparel Content',
        'lede': 'Apparel Content für OACE: Run, Produkt und Details. Bewegtbild, das die Kollektion dort zeigt, wo sie hingehört: in Bewegung.',
        'services': ['Produktvideo', 'Social Content', 'Color Grading'],
        'stats': [{'n': 25000, 'label': 'Instagram-Abonnenten des Creators, mit dem das Lauf-Video entstanden ist'}],
    },
    'preloved': {
        'kicker': 'Fashion Content',
        'lede': 'Fashion-Content für PreLoveDeals: Designertaschen aus zweiter Hand, inszeniert wie neu. Bag Walks, Stills und Edits für Shop und Social.',
        'services': ['Produktvideo', 'Fotografie', 'Social Edits'],
    },
    'dj': {
        'kicker': 'Launch & Booth',
        'lede': 'DJ-Sets und Launch-Content: vom Launch-Video bis zu Booth-Fotos zur Golden Hour. Bilder, die nach Sound aussehen.',
        'services': ['Launch-Video', 'Eventfotografie', 'Social Content'],
        'stats': [{'text': 'Neue Bookings', 'label': 'Externe Veranstalter sind über den Content direkt auf die DJs zugekommen'}],
    },
    'heizungsfuchs': {
        'kicker': 'Werbespots',
        'lede': 'Werbespots für Heizungsfuchs24: Wärmepumpe und Heizungstechnik verständlich und hochwertig gezeigt, als Spot und Teaser für Ads und Social.',
        'services': ['Werbespot', 'Teaser', 'Ads', 'Captions'],
        'stats': [{'n': 1500, 'label': 'YouTube-Abonnenten'}, {'n': 100000, 'label': 'Aufrufe in einem Jahr'}],
    },
    'stadtclean': {
        'kicker': 'Recruiting Reel',
        'lede': 'Recruiting-Reel für Stadtclean: echte Mitarbeitende, echte Stimmen. Mit Captions für Social, damit es auch ohne Ton funktioniert.',
        'services': ['Recruiting', 'Reel', 'Captions'],
        'stats': [{'n': 60, 'label': 'Bewerbungen auf ein einziges Recruiting-Video'}],
    },
    'creativeclub': {
        'kicker': 'Imagefilm',
        'lede': 'Interview-Imagefilm für Creative Club Cologne: ruhig inszeniert, nah an der Person und mit Captions für Social.',
        'services': ['Interview', 'Imagefilm', 'Captions'],
    },
}

ASSET_V = '20261216c'  # bei Änderungen an CSS/JS hochzählen (Cache)

ATTR = re.compile(r'([\w-]+)="([^"]*)"')


def attrs(tag):
    return {k: html.unescape(v) for k, v in ATTR.findall(tag)}


def esc(s):
    return html.escape(s, quote=True)


def parse_bundles(index):
    out = []
    for m in re.finditer(r'<article class="tile bundle"[^>]*>.*?</article>', index, re.S):
        block = m.group(0)
        a = attrs(re.match(r'<article[^>]*>', block).group(0))
        bid = a['id'].replace('projekt-', '')
        slides = []
        for t in re.finditer(r'<(video|img) class="slide[^>]*>', block):
            sa = attrs(t.group(0))
            src = sa.get('src') or sa.get('data-src')
            slides.append({'kind': t.group(1), 'src': src, 'ratio': float(sa.get('data-ratio', '1.7778')),
                           'label': sa.get('data-label', ''), 'poster': sa.get('poster')})
        logo = re.search(r'<span class="bundle-logo[^"]*">(.*?)</span>', block, re.S).group(1).strip()
        logo_img = re.search(r'src="([^"]+)"', logo)
        cap = re.search(r'<div class="bc-row mono"><span>(.*?)</span>', block, re.S).group(1)
        title = re.search(r'<span class="t-title">(?:<a[^>]*>)?(.*?)(?:</a>)?</span>', block, re.S).group(1)
        tcat = re.search(r'<span class="t-cat mono">(.*?)</span>', block).group(1)
        out.append({'id': bid, 'cat': a.get('data-cat'), 'title': html.unescape(title), 'tcat': html.unescape(tcat),
                    'cap': html.unescape(cap), 'slides': slides,
                    'logo_img': logo_img.group(1) if logo_img else None,
                    'logo_text': None if logo_img else html.unescape(re.sub('<[^>]+>', '', logo))})
    return out


def poster_for(s):
    if s['kind'] == 'img':
        return s['src']
    if s.get('poster'):
        return s['poster']
    base = os.path.basename(s['src']).replace('-sm.mp4', '').replace('.mp4', '')
    return f'assets/images/web/{base}.jpg'


def full_for(s):
    """Volle Auflösung, falls vorhanden (für Hauptvideo und Lightbox)."""
    if s['kind'] == 'img':
        return s['src']
    full = s['src'].replace('-sm.mp4', '.mp4')
    return full if os.path.exists(os.path.join(ROOT, full)) else s['src']


def media(s, cls='', lazy=True, use_full=False):
    src = full_for(s) if use_full else s['src']
    if s['kind'] == 'img':
        return f'<img class="{cls}" src="{esc(src)}" alt="{esc(s["label"])}" loading="lazy">'
    return (f'<video class="{cls}" data-src="{esc(src)}" poster="{esc(poster_for(s))}" '
            f'muted loop playsinline preload="none" disablepictureinpicture></video>')


NAV = f'''  <header class="nav on-dark" id="nav"><div class="nav-inner glass">
    <a href="/" class="nav-logo" aria-label="Fabian Visuals — Start">
      <img src="assets/images/logos/fabian-visuals-icon-white.png" alt="Fabian Visuals" width="160" height="25">
    </a>
    <nav class="nav-links mono" aria-label="Hauptnavigation">
      <a href="/#work">Projekte</a>
      {nav_drop('/#services')}
      <a href="/#about">Studio</a>
      <a href="/#contact">Kontakt</a>
    </nav>
    <span class="nav-meta mono">Bonn <span data-clock>--:--</span></span>
    <button class="nav-burger mono" aria-label="Menü öffnen" aria-expanded="false" aria-controls="menu"><span class="nb-open">Menü</span><span class="nb-close">Schließen</span></button>
    <a href="/#contact" class="nav-cta mono"><i class="dot"></i>Anfrage</a>
  </div></header>

  <div class="menu" id="menu" aria-hidden="true">
    <nav class="menu-links">
      <a href="/#work"><i class="mono">01</i>Projekte</a>
      <a href="/#services"><i class="mono">02</i>Leistungen</a>
      <a href="/#process"><i class="mono">03</i>Prozess</a>
      <a href="/#about"><i class="mono">04</i>Studio</a>
      <a href="/#contact"><i class="mono">05</i>Kontakt</a>
    </nav>
    {menu_svc()}
    <div class="menu-foot mono">
      <a href="mailto:kontakt@fabianvisuals.de">kontakt@fabianvisuals.de</a>
      <a href="https://instagram.com/Fabian.Visuals" target="_blank" rel="noopener">Instagram ↗︎</a>
    </div>
  </div>
'''

FOOTER = f'''  <footer class="footer">
    <div class="footer-cols mono">
      <div><span class="f-label">Navigation</span><a href="/#work">Projekte</a><a href="/#services">Leistungen</a><a href="/#process">Prozess</a><a href="/#about">Studio</a></div>
      {footer_col()}
      <div><span class="f-label">Social</span><a href="https://instagram.com/Fabian.Visuals" target="_blank" rel="noopener">Instagram ↗︎</a><a href="https://tiktok.com/@fabian.visuals" target="_blank" rel="noopener">TikTok ↗︎</a><a href="https://wa.me/491785003656" target="_blank" rel="noopener">WhatsApp ↗︎</a></div>
      <div><span class="f-label">Rechtliches</span><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a></div>
      <div><span class="f-label">Region</span><span>Bonn — Köln<br>Düsseldorf — Aachen</span></div>
      <button class="to-top mono" type="button">Nach oben ↑</button>
    </div>
    <div class="footer-mark" aria-hidden="true">
      <img src="assets/images/logos/fabian-visuals-icon-white.png" alt="">
    </div>
    <div class="footer-bottom mono"><span>© 2026 Fabian Visuals</span><span>Crafted in Bonn</span></div>
  </footer>
'''


SITE = 'https://fabianvisuals.de'


def added_date(path):
    """Datum, an dem die Datei ins Repo kam (für VideoObject.uploadDate)."""
    try:
        out = subprocess.run(['git', 'log', '--diff-filter=A', '--follow', '--format=%cI', '--', path],
                             cwd=ROOT, capture_output=True, text=True).stdout.split()
        if out:
            return out[-1]
    except Exception:
        pass
    return '2026-12-01T00:00:00+01:00'


def jsonld(b, c, feat, desc_full):
    url = f'{SITE}/projekt-{b["id"]}'
    graph = [
        {
            '@type': 'BreadcrumbList',
            'itemListElement': [
                {'@type': 'ListItem', 'position': 1, 'name': 'Start', 'item': f'{SITE}/'},
                {'@type': 'ListItem', 'position': 2, 'name': 'Projekte', 'item': f'{SITE}/#work'},
                {'@type': 'ListItem', 'position': 3, 'name': b['title'], 'item': url},
            ],
        },
        {
            '@type': 'CreativeWork',
            '@id': url + '#projekt',
            'name': f'{b["title"]} — {c["kicker"]}',
            'description': desc_full,
            'url': url,
            'image': f'{SITE}/{poster_for(feat)}',
            'inLanguage': 'de-DE',
            'creator': {'@id': f'{SITE}/#business'},
            'about': {'@type': 'Organization', 'name': b['title']},
            'keywords': ', '.join(c.get('services', [])),
        },
    ]
    if feat['kind'] == 'video':
        graph.append({
            '@type': 'VideoObject',
            'name': f'{b["title"]} — {feat["label"]}',
            'description': desc_full,
            'thumbnailUrl': [f'{SITE}/{poster_for(feat)}'],
            'contentUrl': f'{SITE}/{full_for(feat)}',
            'uploadDate': added_date(full_for(feat)),
            'inLanguage': 'de-DE',
            'creator': {'@id': f'{SITE}/#business'},
        })
    data = {'@context': 'https://schema.org', '@graph': graph}
    return json.dumps(data, ensure_ascii=False, indent=1).replace('</', '<\\/')


def page(b, nxt):
    c = CASES.get(b['id'], {'kicker': b['tcat'], 'lede': '', 'services': []})
    slides = b['slides']
    feat, rest = slides[0], slides[1:]
    n = len(slides)
    count = f'{n:02d} {"Arbeit" if n == 1 else "Arbeiten"}'
    logo = (f'<img src="{esc(b["logo_img"])}" alt="{esc(b["title"])}">' if b['logo_img']
            else f'<span class="mono">{esc(b["logo_text"])}</span>')
    feat_ratio = f'{feat["ratio"]:.4f}'
    items = []
    for i, s in enumerate(rest, start=2):
        items.append(
            f'''        <figure class="case-item" data-index="{i - 1}" data-cursor="Groß" style="--r:{s["ratio"]:.4f}">
          <div class="ci-media">{media(s, "ci-v")}</div>
          <figcaption class="mono"><span>{i:02d}</span>{esc(s["label"])}</figcaption>
        </figure>''')
    lb = ''.join(
        f'<template data-kind="{s["kind"]}" data-src="{esc(full_for(s))}" data-poster="{esc(poster_for(s))}" data-label="{esc(s["label"])}" data-ratio="{s["ratio"]:.4f}"></template>'
        for s in slides)
    services = ''.join(f'<li>{esc(x)}</li>' for x in c['services'])
    stats_html = ''
    if c.get('stats'):
        cells = []
        for st in c['stats']:
            if 'text' in st:
                val = f'<span class="cs-val cs-val--text">{esc(st["text"])}</span>'
            else:
                shown = f'{st["n"]:,}'.replace(',', '.') + st.get('suffix', '')
                val = f'<span class="cs-val" data-to="{st["n"]}" data-suffix="{esc(st.get("suffix", ""))}">{shown}</span>'
            cells.append(f'<div class="cs-item">{val}<span class="cs-label">{esc(st["label"])}</span></div>')
        stats_html = f'''
    <section class="case-stats" aria-label="Ergebnisse">
      <div class="cs-head mono"><span>Ergebnisse</span><span>{esc(b["title"])}</span></div>
      <div class="cs-grid" style="--n:{len(cells)}">{''.join(cells)}</div>
    </section>
'''
    words = esc(b['title'])
    desc = esc(c['lede'])[:155]
    grid = ('\n'.join(items)) if items else ''
    grid_section = f'''
    <section class="case-grid-wrap" aria-label="Alle Arbeiten">
      <div class="case-grid-head mono"><span>Alle Arbeiten</span><span>{count}</span></div>
      <div class="case-grid">
{grid}
      </div>
    </section>
''' if items else ''
    return f'''<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{esc(b["title"])} — {esc(c["kicker"])} | Fabian Visuals</title>
  <meta name="description" content="{desc}">
  <meta name="theme-color" content="#0b0b0b">
  <link rel="canonical" href="https://fabianvisuals.de/projekt-{b["id"]}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Fabian Visuals">
  <meta property="og:title" content="{esc(b["title"])} — Fabian Visuals">
  <meta property="og:description" content="{desc}">
  <meta property="og:image" content="https://fabianvisuals.de/{esc(poster_for(feat))}">
  <meta property="og:url" content="https://fabianvisuals.de/projekt-{b["id"]}">
  <meta property="og:locale" content="de_DE">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1">
  <link rel="icon" type="image/svg+xml" href="assets/icons/favicon.svg">
  <script type="application/ld+json">
{jsonld(b, c, feat, c["lede"])}
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500&family=IBM+Plex+Mono:wght@400&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/reset.css">
  <link rel="stylesheet" href="css/site.css?v={ASSET_V}">
  <link rel="stylesheet" href="css/case.css?v={ASSET_V}">
  <script>document.documentElement.classList.add('js');</script>
</head>
<body class="case-page" data-case="{b["id"]}">
<!-- generiert von tools/build_cases.py — Änderungen an Clips bitte in index.html, Texte im Skript -->

{NAV}
  <main id="top">
    <section class="case-hero">
      <a class="case-back mono" href="/#projekt-{b["id"]}"><span>←</span> Alle Projekte</a>
      <div class="case-head">
        <div class="case-head-l">
          <div class="case-logo glass">{logo}</div>
          <p class="case-kicker mono">{esc(c["kicker"])}</p>
          <h1 class="case-title"><span class="line"><span class="split-words">{words}</span></span></h1>
        </div>
        <div class="case-head-r">
          <p class="case-lede">{esc(c["lede"])}</p>
          <dl class="case-meta mono">
            <div><dt>Kategorie</dt><dd>{esc(b["tcat"])}</dd></div>
            <div><dt>Umfang</dt><dd>{count}</dd></div>
            <div><dt>Leistungen</dt><dd><ul>{services}</ul></dd></div>
          </dl>
        </div>
      </div>
    </section>
{stats_html}
    <section class="case-feature" aria-label="Hauptprojekt">
      <figure class="cf-frame" data-index="0" data-cursor="Groß" style="--r:{feat_ratio}">
        {media(feat, "cf-v", use_full=True)}
        <figcaption class="cf-cap mono"><span>01</span>{esc(feat["label"])}</figcaption>
      </figure>
    </section>
{grid_section}
    <a class="case-next" href="/projekt-{nxt["id"]}" data-cursor="Weiter">
      <span class="cn-bg" style="background-image:url('{esc(poster_for(nxt["slides"][0]))}')"></span>
      <span class="cn-label mono">Nächstes Projekt</span>
      <span class="cn-title">{esc(nxt["title"])}<span class="cn-arrow">→</span></span>
      <span class="cn-cat mono">{esc(nxt["tcat"])}</span>
    </a>
  </main>

{FOOTER}
  <div class="lightbox" aria-hidden="true" role="dialog" aria-label="Großansicht">
    <div class="lb-stage"></div>
    <div class="lb-bar mono"><span class="lb-count"></span><span class="lb-label"></span></div>
    <button class="lb-btn lb-prev mono" type="button" aria-label="Vorheriges">←</button>
    <button class="lb-btn lb-next mono" type="button" aria-label="Nächstes">→</button>
    <button class="lb-close mono" type="button">Schließen ✕</button>
    <div class="lb-data" hidden>{lb}</div>
  </div>

  <div class="cursor" aria-hidden="true"><span class="cursor-label"></span></div>

  <script src="js/vendor/gsap.min.js"></script>
  <script src="js/vendor/ScrollTrigger.min.js"></script>
  <script src="js/vendor/lenis.min.js"></script>
  <script src="js/case.js?v={ASSET_V}"></script>
</body>
</html>
'''


def main():
    index = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    bundles = parse_bundles(index)
    missing = []
    for i, b in enumerate(bundles):
        nxt = bundles[(i + 1) % len(bundles)]
        for s in b['slides']:
            p = poster_for(s)
            if not os.path.exists(os.path.join(ROOT, p)):
                missing.append(p)
        with open(os.path.join(ROOT, f'projekt-{b["id"]}.html'), 'w', encoding='utf-8') as f:
            f.write(page(b, nxt))
        print(f'projekt-{b["id"]}.html  ({len(b["slides"])} Arbeiten)')
    if missing:
        print('FEHLENDE POSTER:', *missing, sep='\n  ')
        sys.exit(1)


if __name__ == '__main__':
    main()
