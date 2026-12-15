# Fabian Visuals Website

Statische HTML/CSS/JS-Website (kein Build-Schritt). Ersetzt die vorherige Wix-Seite.

## Lokal ansehen

    python3 -m http.server 8080

Dann im Browser öffnen: http://localhost:8080/index.html

## Deployment (Cloudflare Pages via GitHub)

**Status: live.** Repo ist unter `github.com/fabianvisualsmedia/fabian-visuals-site` (main), Cloudflare Pages-Projekt `fabian-visuals-site` ist bereits mit diesem Repo verbunden (Git-Integration existierte schon) und deployt automatisch bei jedem Push nach `main`. Aktuell erreichbar unter https://fabian-visuals-site.pages.dev — Build-Einstellungen bereits korrekt (kein Build-Command, kein Framework-Preset, Root als Output-Dir).

Cloudflare strippt `.html`-Endungen automatisch (308-Redirect `/impressum.html` → `/impressum`, usw.) — funktioniert, kein Handlungsbedarf.

Offen: Custom Domain `fabianvisuals.de` unter dem Pages-Projekt-Tab "Custom domains" hinzufügen und den dortigen DNS-Anweisungen folgen.

## Startseite (Redesign Dez 2026, monochrom + roter Akzent + Glas)

`index.html` + `css/site.css` + `js/site.js`. GSAP, ScrollTrigger und Lenis liegen lokal unter `js/vendor/` (kein CDN).
Videos in `assets/videos/` (Vollversion 1920 px + `-sm` 960 px für Kacheln), Posterbilder in `assets/images/web/`.
`graffiti`, `sea`, `dance` sind verlangsamte Ping-Pong-Loops der kurzen CutOut-Clips (vorwärts + rückwärts = nahtloser Loop).
Sektionen: Preloader → Vollbild-Video-Hero (Videos wechseln automatisch, kein Overlay) → Haltung → Kapitel 01 (Video + Text) → Projekte (Filter, Grid/Liste) → Kapitel 02 → Leistungen → Archiv (horizontal) → Partner (Tabelle + Logos) → Kapitel 03 → Prozess → Studio/Über mich → FAQ → Kontakt (Formspree) → Footer.
Nebenprojekte (Hochzeiten-Seite, `/poker/`, `/takt/`, `/wallpaper/`) wurden im Dez 2026 aus der Live-Seite entfernt; sie liegen weiter in der Git-Historie (Commit df40fca). `/mail/` bleibt, weil die Mail-Vorlage ihre Bilder von dort lädt.

Offen fürs Redesign:
- [ ] Projekttitel prüfen: „Concrete“, „Coastline“, „Wall Story“, „Night Drive“, „The Booth“, „Golden Hour Set“, „Still“ sind Arbeitstitel (Fouza-Clips: `fouza-*.mp4`)
- [ ] Längeres Showreel und Commercial-Footage nachreichen

## Vor dem Live-Schalten (offene Punkte)

- [x] Formspree-Endpunkte gesetzt: `maqrekge` (Hauptseite) / `xqerpjvq` (Hochzeiten)
- [ ] Benzin-Font-Datei (`Benzin-Bold.woff2`) in `assets/fonts/` ablegen, Lizenz noch nicht vorhanden — `css/main.css:12` referenziert die Datei bereits, `assets/fonts/` existiert aktuell noch nicht (bis dahin greift der Fallback `'Arial Black', sans-serif`). Kostenlose Alternativen geprüft, siehe Chat/Notiz zu Archivo Black / Anton — Entscheidung steht noch aus.
- [ ] Case-Grid final entscheiden: aktuell wieder generische Platzhalter (Musikvideos/DJ-Sets/Taschen-Fotos, echte Kundenfotos wurden zurückgebaut da Bildausschnitte/Frames nicht funktionierten), Kategorien/Titel/echte Fotos/Videos später nachreichen
- [ ] TikTok-URL im Footer bestätigen (aktuell Platzhalter `tiktok.com/@fabian.visuals`, geraten nach IG-Handle-Muster)
- [ ] Client-Logo `one-studio.png` hat schwarzen Hintergrund fest eingebrannt (kein Alpha) statt Transparenz — aktuell unsichtbar da Seite schwarz ist, würde aber als Box auffallen falls der Marquee-Hintergrund sich mal ändert; ggf. freistellen
- [ ] Domain `fabianvisuals.de` auf Cloudflare Pages verbinden (Deployment selbst läuft bereits live über `fabian-visuals-site.pages.dev`)
- [ ] Rechtstexte in `impressum.html`/`datenschutz.html` von Fabian gegenlesen lassen (Basisdaten aus dem Second-Brain-Kontext übernommen, kein Ersatz für Rechtsberatung)
- [ ] Beide im Chat geteilten Cloudflare-API-Tokens im Dashboard rotieren (Settings → API Tokens) — waren im Klartext in der Konversation
