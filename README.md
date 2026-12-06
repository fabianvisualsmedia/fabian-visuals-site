# Fabian Visuals Website

Statische HTML/CSS/JS-Website (kein Build-Schritt). Ersetzt die vorherige Wix-Seite.

## Lokal ansehen

    python3 -m http.server 8080

Dann im Browser öffnen: http://localhost:8080/index.html oder /hochzeiten.html

## Deployment (Cloudflare Pages via GitHub)

**Status: live.** Repo ist unter `github.com/fabianvisualsmedia/fabian-visuals-site` (main), Cloudflare Pages-Projekt `fabian-visuals-site` ist bereits mit diesem Repo verbunden (Git-Integration existierte schon) und deployt automatisch bei jedem Push nach `main`. Aktuell erreichbar unter https://fabian-visuals-site.pages.dev — Build-Einstellungen bereits korrekt (kein Build-Command, kein Framework-Preset, Root als Output-Dir).

Cloudflare strippt `.html`-Endungen automatisch (308-Redirect `/impressum.html` → `/impressum`, `/hochzeiten.html` → `/hochzeiten` usw.) — funktioniert, kein Handlungsbedarf.

Offen: Custom Domain `fabianvisuals.de` unter dem Pages-Projekt-Tab "Custom domains" hinzufügen und den dortigen DNS-Anweisungen folgen.

## Startseite (Redesign Dez 2026)

`index.html` + `css/site.css` + `js/site.js` (Editorial-Grid-Look, inspiriert von leonapp-production.de + Moodboard).
GSAP, ScrollTrigger und Lenis liegen lokal unter `js/vendor/` (kein CDN). Optimierte Bilder/Video-Stills in `assets/images/web/`.
Sektionen: Preloader → Hero mit 3D-Karussell → Ticker → Showreel (Scroll-Expand) → Statement/Zahlen → Works (Filter, Grid/List mit Hover-Preview) → Leistungen (Akkordeon) → Archiv (horizontaler Scroll) → Partner → Prozess → Über mich → FAQ → Kontakt (Formspree) → Footer.
`css/main.css`/`js/main.js` werden nur noch von Impressum/Datenschutz (CSS) bzw. alten Tests genutzt.

Offen fürs Redesign:
- [ ] Längeres Showreel (aktuell Playlist aus 3 kurzen Clips: Coastline, Concrete, Rhein) und mehr Projekt-Footage, v. a. für Commercials/Partnerkunden
- [ ] Projekt-Titel/Jahre in der Works-Sektion prüfen (teils Arbeitstitel, u. a. „Coastline“/„Concrete“ für CutOut10/CutOut17 in `assets/videos/`)
- [ ] Zahlen in der Statement-Sektion prüfen/anpassen

## Vor dem Live-Schalten (offene Punkte)

- [x] Formspree-Endpunkte gesetzt: `maqrekge` (Hauptseite) / `xqerpjvq` (Hochzeiten)
- [ ] Benzin-Font-Datei (`Benzin-Bold.woff2`) in `assets/fonts/` ablegen, Lizenz noch nicht vorhanden — `css/main.css:12` referenziert die Datei bereits, `assets/fonts/` existiert aktuell noch nicht (bis dahin greift der Fallback `'Arial Black', sans-serif`). Kostenlose Alternativen geprüft, siehe Chat/Notiz zu Archivo Black / Anton — Entscheidung steht noch aus.
- [ ] Case-Grid final entscheiden: aktuell wieder generische Platzhalter (Musikvideos/DJ-Sets/Taschen-Fotos, echte Kundenfotos wurden zurückgebaut da Bildausschnitte/Frames nicht funktionierten), Kategorien/Titel/echte Fotos/Videos später nachreichen
- [ ] TikTok-URL im Footer bestätigen (aktuell Platzhalter `tiktok.com/@fabian.visuals`, geraten nach IG-Handle-Muster)
- [ ] Client-Logo `one-studio.png` hat schwarzen Hintergrund fest eingebrannt (kein Alpha) statt Transparenz — aktuell unsichtbar da Seite schwarz ist, würde aber als Box auffallen falls der Marquee-Hintergrund sich mal ändert; ggf. freistellen
- [ ] Domain `fabianvisuals.de` auf Cloudflare Pages verbinden (Deployment selbst läuft bereits live über `fabian-visuals-site.pages.dev`)
- [ ] Rechtstexte in `impressum.html`/`datenschutz.html` von Fabian gegenlesen lassen (Basisdaten aus dem Second-Brain-Kontext übernommen, kein Ersatz für Rechtsberatung)
- [ ] Beide im Chat geteilten Cloudflare-API-Tokens im Dashboard rotieren (Settings → API Tokens) — waren im Klartext in der Konversation

## Afterglow Poker (`/poker/`)

Eigenständige Web-App (PWA) unter `poker/`: Texas Hold'em gegen KI, unendliche Bankroll. Kein Build-Schritt.
- `poker/index.html` – komplette App (CSS + JS inline), `noindex`
- `poker/manifest.webmanifest` + `poker/icons/` – installierbar („Zum Home-Bildschirm“)
- `poker/sw.js` – Offline-Cache. Bei Änderungen an der App `VERSION` in `sw.js` hochzählen.

## Wallpaper Studio (`/wallpaper/`)

Eigenständige Web-App (PWA): generiert Wallpaper in Full HD, QHD, 4K und iPhone-Auflösung per WebGL-Shader, 16 Looks + 7 Glas-Effekte. Kein Build-Schritt.
- `wallpaper/index.html` – komplette App (CSS + JS + Shader inline), `noindex`
- `wallpaper/manifest.webmanifest` + `wallpaper/icons/` – in Chrome über „App installieren“ installierbar
- `wallpaper/sw.js` – Offline-Cache. Bei Änderungen an der App `VERSION` in `sw.js` hochzählen.

## Takt Daily (`/takt/`)

Eigenständige Web-App (PWA) unter `takt/`: Tages-Score aus Schlaf, Wecker, Koffein, Arbeitszeit, Gewohnheiten und Tagesabschluss. Kein Build-Schritt.
- `takt/index.html` – komplette App (CSS + JS inline), `noindex`, Daten nur im `localStorage` des Geräts
- `takt/manifest.webmanifest` + `takt/icons/` – installierbar („Zum Startbildschirm“ / Chrome „App installieren“)
- `takt/sw.js` – Offline-Cache. Bei Änderungen an der App `VERSION` in `sw.js` hochzählen.
