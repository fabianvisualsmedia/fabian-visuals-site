#!/usr/bin/env python3
"""Erzeugt die Leistungs-Seiten (videograf-bonn.html usw.) und aktualisiert das Leistungs-Menü
in index.html. Projekte/Clips kommen aus den Bundles in index.html (wie bei build_cases.py),
Texte stehen unten in PAGES.

Aufruf:  python3 tools/build_services.py   (danach python3 tools/build_cases.py)
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
import build_cases as bc  # noqa: E402
from site_parts import SERVICES, nav_drop, menu_svc, footer_col, book_block, cal_href  # noqa: E402

ROOT = bc.ROOT
SITE = 'https://fabianvisuals.de'
esc = bc.esc

# Gemeinsamer Ablauf (gleich wie auf der Startseite)
PROCESS = [
    ('Erstgespräch', 'Wir klären Ziel, Zielgruppe, Budget und Kanäle. Kostenlos und unverbindlich, per Call oder auf einen Kaffee in Bonn.'),
    ('Konzept', 'Treatment, Moodboard, Shotlist und Drehplan. Du weißt genau, was dich erwartet, bevor die Kamera läuft.'),
    ('Produktion', 'Cinema-Kamera, Licht, Gimbal, Drohne nach Bedarf. Effizient am Set, mit Raum für spontane Momente.'),
    ('Schnitt & Lieferung', 'Edit, Color, Sound und alle Formate. Zwei Korrekturschleifen inklusive, auf Wunsch mit Posting-Plan.'),
]

FAQ_COMMON = {
    'kosten': ('Was kostet eine Produktion?',
               'Das hängt von Umfang, Drehtagen und Formaten ab. Nach dem Erstgespräch bekommst du ein transparentes Angebot mit klaren Leistungen und ohne versteckte Kosten.'),
    'region': ('Bist du nur in Bonn unterwegs?',
               'Basis ist Bonn. Regelmäßig drehe ich in Köln, Düsseldorf, Aachen und im Rhein-Sieg-Kreis, für passende Projekte auch deutschlandweit.'),
}

PAGES = {
    'videograf-bonn': {
        'title': 'Videograf in Bonn | Videoproduktion für Marken — Fabian Visuals',
        'desc': 'Videograf aus Bonn für Marken, Unternehmen und Künstler: Konzept, Dreh, Schnitt und Color aus einer Hand. Brand Films, Reels und Werbespots für Bonn, Köln und Düsseldorf.',
        'kicker': 'Videograf · Bonn',
        'h1': 'Videograf in Bonn.',
        'lede': 'Videos, die nicht nach Stock aussehen. Für Marken, Unternehmen und Künstler aus Bonn und der Region, von der ersten Idee bis zum fertigen Clip für jeden Kanal.',
        'hero': ('video', 'assets/videos/zaves-trailer.mp4', 'assets/images/web/zaves-trailer.jpg'),
        'tags': ['Brand Film', 'Werbespot', 'Reels', 'Recruiting', 'Eventfilm', 'Musikvideo', 'Color Grading', 'Drohne'],
        'intro': [
            'Ich bin Fabian, Videograf aus Bonn. Ich produziere Videos für Marken, Unternehmen und Künstler zwischen Bonn, Köln und Düsseldorf: vom Brand Film im leeren Stadion bis zum Recruiting-Reel, das 60 Bewerbungen gebracht hat.',
            'Du bekommst alles aus einer Hand: Konzept, Dreh, Schnitt, Color Grading und Sound. Kein Agentur-Overhead, kurze Wege und eine Bildsprache, die zu deiner Marke passt, nicht zu einem Template.',
        ],
        'offer': [
            ('Brand Films', 'Die Geschichte hinter deiner Marke, filmisch erzählt. Für Website, Launch und Social.'),
            ('Werbespots & Ads', 'Kurze, klare Spots für YouTube, Instagram und Meta Ads. In allen Formaten geschnitten.'),
            ('Social Content', 'Reels und Shorts, die im Feed funktionieren. Mit Captions, damit sie auch ohne Ton wirken.'),
            ('Recruiting-Videos', 'Echte Mitarbeitende, echte Stimmen. Damit sich die Richtigen bei dir bewerben.'),
        ],
        'cases': ['zaves', 'heizungsfuchs', 'stadtclean', 'onestudio', 'fouza', 'creativeclub'],
        'stats': [('heizungsfuchs', 1), ('zaves', 0), ('stadtclean', 0)],
        'faq': [
            ('Was macht ein Videograf genau?',
             'Ein Videograf plant, filmt und schneidet Videos, meist als Ein-Personen-Produktion oder mit kleinem Team. Bei mir heißt das: Konzept, Dreh, Schnitt, Color Grading und Sound kommen aus einer Hand.'),
            ('Wie schnell bekomme ich mein Video?',
             'Social-Content meist innerhalb von 5–7 Werktagen, Werbespots und Imagefilme je nach Umfang in 2–3 Wochen. Eilige Projekte? Sprich mich an.'),
            FAQ_COMMON['kosten'],
            FAQ_COMMON['region'],
        ],
        'cta': 'Lass uns dein nächstes Video in Bonn drehen.',
    },
    'fotograf-bonn': {
        'title': 'Fotograf in Bonn | Event-, Produkt- & Businessfotos — Fabian Visuals',
        'desc': 'Fotograf aus Bonn für Events, Produkte, Portraits und Brand-Content. Bilder mit eigener Bildsprache für Website, Social Media und Presse, in Bonn, Köln und Umgebung.',
        'kicker': 'Fotograf · Bonn',
        'h1': 'Fotograf in Bonn.',
        'lede': 'Bilder mit Haltung statt Standard-Shooting. Eventfotografie, Produktfotos und Portraits für Marken, Künstler und Unternehmen in Bonn und Umgebung.',
        'hero': ('img', 'assets/images/web/dj-hands.jpg', None),
        'tags': ['Eventfotografie', 'Produktfotos', 'Business-Portraits', 'Künstlerfotos', 'Brand Content', 'Cover-Artwork'],
        'intro': [
            'Neben Video fotografiere ich für Marken, Künstler und Unternehmen aus Bonn und Köln. Dabei denke ich wie beim Film: Licht, Komposition und Stimmung zuerst, damit deine Bilder auffallen und nicht wie aus der Bilddatenbank wirken.',
            'Oft entstehen Fotos und Videos am selben Tag. Das spart dir Zeit und Budget, und deine Website, dein Instagram-Feed und deine Ads sehen aus einem Guss aus.',
        ],
        'offer': [
            ('Eventfotografie', 'DJ-Sets, Launches, Firmenevents. Die Energie des Abends, nicht nur Gruppenfotos.'),
            ('Produktfotografie', 'Still-Life und Detailaufnahmen für Shop, Social und Kampagnen.'),
            ('Portraits & Business', 'Natürliche Portraits für Team-Seite, LinkedIn und Presse.'),
            ('Künstler & Cover', 'Pressefotos und Cover-Artwork für Musiker und DJs.'),
        ],
        'cases': ['dj', 'preloved', 'oace', 'fouza'],
        'stats': [('dj', 0)],
        'faq': [
            ('Machst du Foto und Video am selben Tag?',
             'Ja, das ist sogar die Regel. Du bekommst Fotos und Videos mit derselben Bildsprache, das spart einen zweiten Termin und Budget.'),
            ('Wie bekomme ich die Bilder?',
             'Als bearbeitete, hochaufgelöste Dateien per Download-Link, auf Wunsch zusätzlich in Formaten für Instagram, Website und Druck.'),
            FAQ_COMMON['kosten'],
            FAQ_COMMON['region'],
        ],
        'cta': 'Lass uns dein Shooting in Bonn planen.',
    },
    'imagefilm-bonn': {
        'title': 'Imagefilm & Werbefilm Bonn | Videoproduktion für Unternehmen — Fabian Visuals',
        'desc': 'Imagefilme und Werbefilme für Unternehmen aus Bonn und Köln: vom Handwerksbetrieb bis zur Marke. Konzept, Dreh und Schnitt aus einer Hand, für Website, YouTube und Ads.',
        'kicker': 'Imagefilm · Werbefilm · Bonn',
        'h1': 'Imagefilm & Werbefilm in Bonn.',
        'lede': 'Dein Unternehmen, so erzählt, dass Kunden und Bewerber verstehen, warum ihr anders seid. Für Website, YouTube, Messen und Ads.',
        'hero': ('video', 'assets/videos/heizungsfuchs-film-sm.mp4', 'assets/images/web/heizungsfuchs-film.jpg'),
        'tags': ['Imagefilm', 'Werbefilm', 'Unternehmensfilm', 'Recruiting', 'Interview', 'YouTube', 'Ads'],
        'intro': [
            'Ein guter Imagefilm erklärt nicht nur, was ihr macht, sondern zeigt, wie es sich anfühlt, mit euch zu arbeiten. Für Heizungsfuchs24 sind so aus Wärmepumpen und Heizungstechnik Videos geworden, mit denen der YouTube-Kanal in einem Jahr 100.000 Aufrufe und 1.500 Abonnenten erreicht hat.',
            'Ich arbeite mit kleinen Teams und klaren Abläufen: wenig Aufwand für dich im Betrieb, ein Drehtag statt einer Woche Chaos, und am Ende Schnittfassungen für jeden Kanal.',
        ],
        'offer': [
            ('Imagefilm', 'Euer Unternehmen in 60–120 Sekunden. Für Website, Messe und Präsentationen.'),
            ('Werbefilm & Spots', 'Kurze Spots mit klarer Botschaft für YouTube, Meta Ads und Social.'),
            ('Interviews', 'Gründer, Team oder Kunden vor der Kamera, ruhig inszeniert und natürlich.'),
            ('Recruiting-Film', 'Zeigt Bewerbern den echten Arbeitsalltag. Bei Stadtclean: 60 Bewerbungen auf ein Video.'),
        ],
        'cases': ['heizungsfuchs', 'stadtclean', 'creativeclub', 'zaves', 'onestudio'],
        'stats': [('heizungsfuchs', 0), ('heizungsfuchs', 1), ('stadtclean', 0)],
        'faq': [
            ('Wie lang sollte ein Imagefilm sein?',
             'Für die Website meist 60–120 Sekunden. Zusätzlich schneide ich kurze Versionen von 15–30 Sekunden für Social Media und Ads, damit ein Dreh für alle Kanäle reicht.'),
            ('Wie viel Aufwand ist der Dreh für meinen Betrieb?',
             'Wenig. Wir planen vorab genau, wer wann vor der Kamera steht. Oft reicht ein Drehtag, ohne dass der Betrieb stillsteht.'),
            FAQ_COMMON['kosten'],
            FAQ_COMMON['region'],
        ],
        'cta': 'Lass uns über euren Imagefilm sprechen.',
    },
    'social-media-content-bonn': {
        'title': 'Social Media Content Bonn | Reels & Content-Produktion — Fabian Visuals',
        'desc': 'Social-Media-Content aus Bonn: Reels, TikToks und YouTube Shorts mit Strategie. Content-Tage, Hooks, Captions und Insights-Analyse für Marken und Unternehmen in Bonn und Köln.',
        'kicker': 'Social Media · Reels · Bonn',
        'h1': 'Social Media Content aus Bonn.',
        'lede': 'Reels, TikToks und Shorts, die nicht nur gut aussehen, sondern gesehen werden. Mit Strategie, Hooks und regelmäßigen Content-Tagen.',
        'hero': ('video', 'assets/videos/beach-run.mp4', 'assets/images/web/beach-run.jpg'),
        'tags': ['Instagram Reels', 'TikTok', 'YouTube Shorts', 'Content-Tage', 'Hooks & Skripte', 'Captions', 'Insights'],
        'intro': [
            'Social Media lebt von Regelmäßigkeit und den ersten zwei Sekunden. Deshalb plane ich mit dir nicht einzelne Videos, sondern Content-Tage: an einem Termin entstehen Reels für mehrere Wochen, mit Hooks, die zum Weiterschauen bringen.',
            'Die Ergebnisse sprechen für sich: über 200.000 Instagram-Aufrufe für One Studio, 200.000 Aufrufe mit nur zwei Reels für ZAVES. Danach schauen wir gemeinsam in die Insights und machen mehr von dem, was funktioniert.',
        ],
        'offer': [
            ('Content-Tage', 'Ein Drehtag, Content für Wochen. Geplant, gefilmt und fertig geschnitten.'),
            ('Hooks & Skripte', 'Die ersten Sekunden entscheiden. Ich schreibe Hooks und Abläufe mit dir.'),
            ('Schnitt & Captions', 'Hochkant, schnell, mit Untertiteln, damit Reels auch ohne Ton wirken.'),
            ('Insights-Analyse', 'Was funktioniert, was nicht? Wir werten aus und passen den Plan an.'),
        ],
        'cases': ['onestudio', 'zaves', 'preloved', 'stadtclean', 'oace', 'heizungsfuchs'],
        'stats': [('onestudio', 0), ('zaves', 0), ('onestudio', 1)],
        'faq': [
            ('Wie viele Reels entstehen an einem Content-Tag?',
             'Je nach Konzept mehrere fertige Clips, ausgelegt auf mehrere Wochen regelmäßiges Posten.'),
            ('Postest du die Videos auch?',
             'Auf Wunsch bekommst du einen Posting-Plan mit Captions und Zeitpunkten. Gepostet wird über deinen Account, damit du die Kontrolle behältst.'),
            ('Wie schnell sind die Reels fertig?',
             'Social-Content liefere ich meist innerhalb von 5–7 Werktagen nach dem Dreh.'),
            FAQ_COMMON['kosten'],
        ],
        'cta': 'Lass uns deinen Content-Plan bauen.',
    },
    'musikvideo-koeln': {
        'title': 'Musikvideo Köln & Bonn | Musikvideo-Produktion für Künstler — Fabian Visuals',
        'desc': 'Musikvideos für Künstler und Labels aus Köln und Bonn: eigene Bildsprache, Cinema-Look und Snippets für Social. Konzept, Dreh, Schnitt und Color Grading aus einer Hand.',
        'kicker': 'Musikvideo · Köln · Bonn',
        'h1': 'Musikvideos in Köln & Bonn.',
        'lede': 'Für Künstler, die man nicht nur hört, sondern sieht. Musikvideos mit eigener Bildsprache, plus Snippets und Visualizer für Social.',
        'hero': ('video', 'assets/videos/fouza-type.mp4', 'assets/images/web/fouza-type.jpg'),
        'tags': ['Musikvideo', 'Visualizer', 'Snippets', 'Performance', 'Cover-Shooting', 'Color Grading'],
        'intro': [
            'Ein Musikvideo braucht einen Look, den man sofort wiedererkennt. Für FOUZA sind so Videos zwischen Studio, Rheinufer, Parkdeck und Porsche-Shoot entstanden, jede Szene anders und trotzdem unverkennbar ein Künstler.',
            'Ich drehe in Köln, Bonn und Umgebung, mit kleinem Team und schnellen Abläufen. Neben dem Video bekommst du Hochkant-Snippets für Reels und TikTok, damit der Release auch auf Social funktioniert.',
        ],
        'offer': [
            ('Musikvideo', 'Konzept, Locations, Dreh, Schnitt und Color. Dein Song, deine Bildsprache.'),
            ('Snippets & Teaser', 'Hochkant-Cuts für Reels, TikTok und Shorts zum Release.'),
            ('Performance & DJ-Sets', 'Live- und Performance-Videos, Multi-Cam bei DJ-Sets.'),
            ('Cover & Pressefotos', 'Fotos im selben Look für Cover, Spotify und Presse.'),
        ],
        'cases': ['fouza', 'dj'],
        'stats': [('dj', 0)],
        'faq': [
            ('Hilfst du auch beim Konzept?',
             'Ja. Wir entwickeln zusammen Idee, Look und Locations, passend zu Song und Budget. Du musst nicht mit einem fertigen Treatment kommen.'),
            ('Bekomme ich auch Clips für Social Media?',
             'Ja. Zu jedem Musikvideo schneide ich Hochkant-Snippets für Reels, TikTok und Shorts, damit du zum Release genug Content hast.'),
            FAQ_COMMON['kosten'],
            ('Drehst du nur in Köln und Bonn?',
             'Köln und Bonn sind mein Schwerpunkt, Düsseldorf und Aachen regelmäßig. Für das richtige Projekt fahre ich auch weiter.'),
        ],
        'cta': 'Lass uns über deinen nächsten Release sprechen.',
    },
    'eventfilm-bonn': {
        'title': 'Eventfilm & Aftermovie Bonn | Eventvideograf — Fabian Visuals',
        'desc': 'Eventfilme und Aftermovies aus Bonn: Recaps, DJ-Sets und Same-Day-Reels für Veranstalter, Marken und Clubs in Bonn, Köln und Düsseldorf. Video und Eventfotografie aus einer Hand.',
        'kicker': 'Eventfilm · Aftermovie · Bonn',
        'h1': 'Eventfilm & Aftermovie in Bonn.',
        'lede': 'Die Energie des Abends, eingefangen in Aftermovies, Recaps und Fotostrecken. Same-Day-Edits für Social auf Anfrage.',
        'hero': ('video', 'assets/videos/dj-launch-sm.mp4', 'assets/images/web/dj-launch.jpg'),
        'tags': ['Aftermovie', 'Event-Recap', 'DJ-Sets', 'Same-Day-Reels', 'Eventfotografie', 'Multi-Cam'],
        'intro': [
            'Events passieren einmal. Ich sorge dafür, dass man sie danach noch fühlt: im Aftermovie, im Recap für Social und in Fotos, die die Stimmung tragen. Vom Sport-Event wie HYROX × EDEKA bis zum DJ-Set im Club.',
            'Bei den DJ-Sets, die ich gefilmt habe, hat das Material so gut funktioniert, dass externe Veranstalter von sich aus auf die DJs zugekommen sind. Genau das ist das Ziel: Content, der nach dem Event weiterarbeitet.',
        ],
        'offer': [
            ('Aftermovie', 'Der Film zum Event, mit Musik und Dramaturgie. Für Website, YouTube und die nächste Ausgabe.'),
            ('Recap & Reels', 'Schnelle Hochkant-Cuts für Social, auf Wunsch noch am selben Tag.'),
            ('DJ-Sets & Live', 'Multi-Cam-Aufnahmen von Sets und Performances, sauber im Ton.'),
            ('Eventfotografie', 'Fotostrecken vom Abend, bearbeitet und schnell geliefert.'),
        ],
        'cases': ['hyrox', 'dj', 'oace'],
        'stats': [('dj', 0), ('hyrox', 0)],
        'faq': [
            ('Wie schnell ist das Aftermovie fertig?',
             'Reels für Social auf Wunsch noch am selben Tag (Same-Day-Edit), das komplette Aftermovie je nach Umfang meist in 2–3 Wochen.'),
            ('Filmst du auch Fotos beim Event?',
             'Ja, Video und Eventfotografie gibt es aus einer Hand. So bekommst du beides im selben Look, ohne zweiten Dienstleister.'),
            FAQ_COMMON['kosten'],
            FAQ_COMMON['region'],
        ],
        'cta': 'Lass uns dein nächstes Event festhalten.',
    },
}


def card(b):
    s = b['slides'][0]
    poster = bc.poster_for(s)
    if s['kind'] == 'video':
        m = (f'<video class="sv-v" data-src="{esc(s["src"])}" poster="{esc(poster)}" muted loop playsinline '
             f'preload="none" disablepictureinpicture></video>')
    else:
        m = f'<img src="{esc(s["src"])}" alt="{esc(b["title"])}" loading="lazy">'
    n = len(b['slides'])
    return f'''        <a class="sv-card" href="/projekt-{b["id"]}" data-cursor="Ansehen">
          <span class="svc-media">{m}</span>
          <span class="svc-meta"><span class="svc-t">{esc(b["title"])}</span><span class="svc-c mono">{esc(b["tcat"])} · {n:02d} {"Arbeit" if n == 1 else "Arbeiten"}</span><span class="svc-arrow">→</span></span>
        </a>'''


def stat_cell(case_id, idx):
    st = bc.CASES[case_id]['stats'][idx]
    if 'text' in st:
        val = f'<span class="cs-val cs-val--text">{esc(st["text"])}</span>'
    else:
        shown = f'{st["n"]:,}'.replace(',', '.') + st.get('suffix', '')
        val = f'<span class="cs-val" data-to="{st["n"]}" data-suffix="{esc(st.get("suffix", ""))}">{shown}</span>'
    return f'<div class="cs-item">{val}<span class="cs-label">{esc(st["label"])}<em class="mono">{esc(case_title(case_id))}</em></span></div>'


_titles = {}


def case_title(cid):
    return _titles.get(cid, cid)


def jsonld(slug, p):
    url = f'{SITE}/{slug}'
    name = next(n for s, n, _, _ in SERVICES if s == slug)
    data = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Start', 'item': f'{SITE}/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Leistungen', 'item': f'{SITE}/#services'},
            {'@type': 'ListItem', 'position': 3, 'name': name, 'item': url}]},
        {'@type': 'Service', '@id': url + '#service', 'name': p['h1'].rstrip('.'), 'serviceType': name,
         'description': p['desc'], 'url': url, 'provider': {'@id': f'{SITE}/#business'},
         'areaServed': [{'@type': 'City', 'name': c} for c in ('Bonn', 'Köln', 'Düsseldorf', 'Aachen')],
         'hasOfferCatalog': {'@type': 'OfferCatalog', 'name': name, 'itemListElement': [
             {'@type': 'Offer', 'itemOffered': {'@type': 'Service', 'name': t, 'description': d}} for t, d in p['offer']]}},
        {'@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in p['faq']]},
    ]}
    return json.dumps(data, ensure_ascii=False, indent=1).replace('</', '<\\/')


def page(slug, p, bundles):
    by_id = {b['id']: b for b in bundles}
    cards = '\n'.join(card(by_id[c]) for c in p['cases'] if c in by_id)
    stats = ''.join(stat_cell(c, i) for c, i in p['stats'])
    kind, src, poster = p['hero']
    if kind == 'video':
        hero_media = f'<video class="sv-hero-v" src="{esc(src)}" poster="{esc(poster)}" muted loop playsinline autoplay disablepictureinpicture></video>'
        og = poster
    else:
        hero_media = f'<img class="sv-hero-v" src="{esc(src)}" alt="">'
        og = src
    tags = ''.join(f'<span>{esc(t)}</span><i>✦</i>' for t in p['tags'])
    intro = ''.join(f'<p>{esc(x)}</p>' for x in p['intro'])
    offer = ''.join(
        f'<li class="sv-offer-i"><span class="mono">{i:02d}</span><h3>{esc(t)}</h3><p>{esc(d)}</p></li>'
        for i, (t, d) in enumerate(p['offer'], start=1))
    process = ''.join(
        f'<li><span class="mono">{i:02d}</span><h3>{esc(t)}</h3><p>{esc(d)}</p></li>'
        for i, (t, d) in enumerate(PROCESS, start=1))
    faq = ''.join(
        f'<details class="sv-qa"><summary><span>{esc(q)}</span><span class="plus" aria-hidden="true"></span></summary><p>{esc(a)}</p></details>'
        for q, a in p['faq'])
    others = ''.join(
        f'<a href="/{s}" data-cursor="Öffnen"><span class="so-bg" style="background-image:url(\'{esc(img)}\')"></span>'
        f'<i class="mono">{i:02d}</i><span class="so-t">{esc(n)}</span><span class="so-s mono">{esc(sub)}</span><b>→</b></a>'
        for i, (s, n, sub, img) in enumerate(SERVICES, start=1) if s != slug)
    name = next(n for s, n, _, _ in SERVICES if s == slug)
    v = bc.ASSET_V
    return f'''<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{esc(p["title"])}</title>
  <meta name="description" content="{esc(p["desc"])}">
  <meta name="theme-color" content="#0b0b0b">
  <link rel="canonical" href="{SITE}/{slug}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Fabian Visuals">
  <meta property="og:title" content="{esc(p["h1"].rstrip("."))} — Fabian Visuals">
  <meta property="og:description" content="{esc(p["desc"])}">
  <meta property="og:image" content="{SITE}/{esc(og)}">
  <meta property="og:url" content="{SITE}/{slug}">
  <meta property="og:locale" content="de_DE">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/svg+xml" href="assets/icons/favicon.svg">
  <script type="application/ld+json">
{jsonld(slug, p)}
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500&family=IBM+Plex+Mono:wght@400&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/reset.css">
  <link rel="stylesheet" href="css/site.css?v={v}">
  <link rel="stylesheet" href="css/case.css?v={v}">
  <link rel="stylesheet" href="css/service.css?v={v}">
  <script>document.documentElement.classList.add('js');</script>
</head>
<body class="case-page sv-page" data-service="{slug}">
<!-- generiert von tools/build_services.py — Texte dort in PAGES ändern -->

{bc.NAV}
  <main id="top">
    <section class="sv-hero">
      <div class="sv-hero-media" aria-hidden="true">{hero_media}</div>
      <div class="sv-hero-in">
        <nav class="sv-crumbs mono" aria-label="Brotkrumen"><a href="/">Start</a><span>/</span><a href="/#services">Leistungen</a><span>/</span><span aria-current="page">{esc(name)}</span></nav>
        <p class="case-kicker mono">{esc(p["kicker"])}</p>
        <h1 class="case-title sv-title"><span class="split-words">{esc(p["h1"])}</span></h1>
        <div class="sv-hero-foot">
          <p class="case-lede">{esc(p["lede"])}</p>
          <div class="sv-ctas">
            <a class="sv-btn sv-btn--w mono" href="/#contact"><i class="dot"></i>Projekt anfragen</a>
            <a class="sv-btn mono" href="#arbeiten">Arbeiten ansehen ↓</a>
          </div>
        </div>
      </div>
    </section>

    <div class="sv-marquee" aria-hidden="true"><div class="sv-mq-track">{tags}{tags}</div></div>

    <section class="sv-intro">
      <span class="sv-label mono"><i></i>Worum es geht</span>
      <div class="sv-intro-txt" data-reveal>{intro}</div>
    </section>

    <section class="sv-offer" aria-labelledby="offer-h">
      <div class="sv-head"><span class="sv-label mono"><i></i>Was du bekommst</span><h2 id="offer-h" class="sv-h2">Leistungen</h2></div>
      <ol class="sv-offer-grid">{offer}</ol>
    </section>

    <section class="case-stats sv-stats" aria-label="Ergebnisse">
      <div class="cs-head mono"><span>Ergebnisse</span><span>Aus echten Projekten</span></div>
      <div class="cs-grid" style="--n:{len(p["stats"])}">{stats}</div>
    </section>

    <section class="sv-work" id="arbeiten" aria-labelledby="work-h">
      <div class="sv-head"><span class="sv-label mono"><i></i>Ausgewählte Arbeiten</span><h2 id="work-h" class="sv-h2">Projekte</h2></div>
      <div class="sv-cards">
{cards}
      </div>
    </section>

    <section class="sv-process" aria-labelledby="proc-h">
      <div class="sv-head"><span class="sv-label mono"><i></i>So arbeiten wir</span><h2 id="proc-h" class="sv-h2">Ablauf</h2></div>
      <ol class="sv-steps">{process}</ol>
    </section>

    <section class="sv-faq" aria-labelledby="faq-h">
      <div class="sv-head"><span class="sv-label mono"><i></i>Häufige Fragen</span><h2 id="faq-h" class="sv-h2">FAQ</h2></div>
      <div class="sv-faq-list">{faq}</div>
    </section>

    <section class="sv-cta">
      <p class="sv-label mono"><i></i>Anfrage</p>
      <h2 class="sv-cta-t">{esc(p["cta"])}</h2>
      <div class="sv-ctas">
        <a class="sv-btn sv-btn--w mono" href="/#contact"><i class="dot"></i>Projekt anfragen</a>
        <a class="sv-btn mono" data-cal href="{cal_href('erstgespraech')}" target="_blank" rel="noopener">Erstgespräch buchen · 15 Min</a>
        <a class="sv-btn mono" href="https://wa.me/491785003656" target="_blank" rel="noopener">WhatsApp ↗︎</a>
        <a class="sv-btn mono" href="mailto:kontakt@fabianvisuals.de">kontakt@fabianvisuals.de</a>
      </div>
    </section>

    <section class="sv-others" aria-labelledby="others-h">
      <div class="sv-head"><span class="sv-label mono"><i></i>Mehr von Fabian Visuals</span><h2 id="others-h" class="sv-h2">Weitere Leistungen</h2></div>
      <nav class="sv-others-list">{others}</nav>
    </section>
  </main>

{bc.FOOTER}
  <div class="cursor" aria-hidden="true"><span class="cursor-label"></span></div>

  <script src="js/vendor/gsap.min.js"></script>
  <script src="js/vendor/ScrollTrigger.min.js"></script>
  <script src="js/vendor/lenis.min.js"></script>
  <script src="js/service.js?v={v}"></script>
  <script src="js/book.js?v={v}" defer></script>
</body>
</html>
'''


def patch_index():
    """Leistungs-Dropdown, Handy-Chips und Footer-Spalte in index.html einsetzen (idempotent)."""
    p = os.path.join(ROOT, 'index.html')
    s = open(p, encoding='utf-8').read()
    s = re.sub(r'<div class="nav-drop">.*?</div></div></div>|<a href="#services">Leistungen</a>(?=\s*<a href="#about">Studio)',
               lambda m: nav_drop('#services'), s, count=1, flags=re.S)
    s = re.sub(r'\s*<div class="menu-svc">.*?</div></div>', '', s, flags=re.S)
    s = s.replace('    </nav>\n    <div class="menu-foot mono">', '    </nav>\n    ' + menu_svc() + '\n    <div class="menu-foot mono">', 1)
    s = re.sub(r'\s*<div class="book">.*?</span></div>', '', s, flags=re.S)
    s = s.replace('class="link-arrow mono">WhatsApp schreiben <span>→</span></a>',
                  'class="link-arrow mono">WhatsApp schreiben <span>→</span></a>\n          ' + book_block(), 1)
    if 'js/book.js' not in s:
        s = s.replace('</body>', f'  <script src="js/book.js?v={bc.ASSET_V}" defer></script>\n</body>', 1)
    s = re.sub(r'<div><span class="f-label">Leistungen</span>.*?</div>\s*', '', s, flags=re.S)
    s = s.replace('<div><span class="f-label">Social</span>', footer_col() + '\n      <div><span class="f-label">Social</span>', 1)
    open(p, 'w', encoding='utf-8').write(s)


def main():
    index = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    bundles = bc.parse_bundles(index)
    _titles.update({b['id']: b['title'] for b in bundles})
    for slug, *_ in SERVICES:
        p = PAGES[slug]
        for c, i in p['stats']:
            assert 'stats' in bc.CASES[c] and len(bc.CASES[c]['stats']) > i, (slug, c, i)
        for path in [p['hero'][1]] + ([p['hero'][2]] if p['hero'][2] else []):
            assert os.path.exists(os.path.join(ROOT, path)), path
        with open(os.path.join(ROOT, f'{slug}.html'), 'w', encoding='utf-8') as f:
            f.write(page(slug, p, bundles))
        print(f'{slug}.html')
    patch_index()
    print('index.html: Leistungs-Menü aktualisiert')


if __name__ == '__main__':
    main()
