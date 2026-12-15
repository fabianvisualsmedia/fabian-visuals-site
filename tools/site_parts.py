"""Gemeinsame Bausteine (Leistungs-Menü, Footer-Spalte) für alle generierten Seiten und index.html.

Die Liste SERVICES ist die einzige Quelle für die Leistungs-Unterseiten:
Menü-Dropdown (Desktop), Chips im Handy-Menü, Footer und tools/build_services.py lesen von hier.
"""
import html

# slug, Menü-Titel, Unterzeile, Vorschaubild
SERVICES = [
    ('videograf-bonn', 'Videograf Bonn', 'Video für Marken & Unternehmen', 'assets/images/web/zaves-keeper.jpg'),
    ('fotograf-bonn', 'Fotograf Bonn', 'Event, Produkt & Portrait', 'assets/images/web/dj-hands.jpg'),
    ('imagefilm-bonn', 'Imagefilm & Werbefilm', 'Für Unternehmen in Bonn & Köln', 'assets/images/web/heizungsfuchs-film.jpg'),
    ('social-media-content-bonn', 'Social Media Content', 'Reels, Content-Tage, Captions', 'assets/images/web/onestudio-training.jpg'),
    ('musikvideo-koeln', 'Musikvideo Köln & Bonn', 'Für Künstler & Labels', 'assets/images/web/fouza-type.jpg'),
    ('eventfilm-bonn', 'Eventfilm & Aftermovie', 'Recaps, DJ-Sets, Same-Day-Reels', 'assets/images/web/hyrox-edeka.jpg'),
]


def _e(s):
    return html.escape(s, quote=True)


def nav_drop(services_href):
    """Desktop: 'Leistungen' mit aufklappendem Panel (Liste + Vorschaubild)."""
    items = ''.join(
        f'<a href="/{slug}" data-np-img="{_e(img)}"><i>{i:02d}</i><span>{_e(name)}<small>{_e(sub)}</small></span></a>'
        for i, (slug, name, sub, img) in enumerate(SERVICES, start=1))
    first = SERVICES[0][3]
    return (f'<div class="nav-drop"><a href="{services_href}" class="nav-drop-t" aria-haspopup="true">Leistungen</a>'
            f'<div class="nav-panel"><div class="np-list">{items}'
            f'<a class="np-all" href="{services_href}">Alle Leistungen im Überblick <b>→</b></a></div>'
            f'<div class="np-preview" aria-hidden="true"><img src="{_e(first)}" alt="" loading="lazy"></div></div></div>')


def menu_svc():
    """Handy-Menü: Leistungs-Seiten als Chips unter den großen Links."""
    chips = ''.join(f'<a href="/{slug}">{_e(name)}</a>' for slug, name, _, _ in SERVICES)
    return f'<div class="menu-svc"><span class="mono">Leistungen &amp; Regionen</span><div class="menu-chips">{chips}</div></div>'


def footer_col():
    links = ''.join(f'<a href="/{slug}">{_e(name)}</a>' for slug, name, _, _ in SERVICES)
    return f'<div><span class="f-label">Leistungen</span>{links}</div>'
