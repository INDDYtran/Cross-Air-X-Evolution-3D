# Cross Air X Evolution 3D

**Crosshair-Studio, 3D-Aim-Arena und transparentes Desktop-Overlay – komplett im Browser bzw. als Windows-App.**

[![GitHub Pages](https://github.com/INDDYtran/Cross-Air-X-Evolution-3D/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/INDDYtran/Cross-Air-X-Evolution-3D/actions/workflows/deploy-pages.yml)
[![Desktop Release](https://github.com/INDDYtran/Cross-Air-X-Evolution-3D/actions/workflows/release-desktop.yml/badge.svg)](https://github.com/INDDYtran/Cross-Air-X-Evolution-3D/actions/workflows/release-desktop.yml)
[![Latest Release](https://img.shields.io/github/v/release/INDDYtran/Cross-Air-X-Evolution-3D?display_name=tag&color=35f2ff)](https://github.com/INDDYtran/Cross-Air-X-Evolution-3D/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**🌐 Web-App:** <https://inddytran.github.io/Cross-Air-X-Evolution-3D/>  
**⬇️ Windows-Download:** [Neueste Version herunterladen](https://github.com/INDDYtran/Cross-Air-X-Evolution-3D/releases/latest)

![Cross Air X Evolution 3D – Editor mit 3D-Arena](docs/screenshots/editor.png)

## Funktionen

- **12 sofort nutzbare Presets** – von *Classic Cross* und *Neon Pulse* bis *Sniper Fine*, *Bracket Pro* und *Frostbite*.
- **Vollständiger Crosshair-Editor** – 7 Formen (Kreuz, T-Form, X-Form, Chevron, Klammern, Ring, Punkt), Armlänge, Strichstärke, Abstand, Linienenden, Zentrumspunkt, Ring-Radius & -Stärke, Rotation, X/Y-Versatz.
- **Farben & Effekte** – 10 Farbpaletten, freie Farbwahl, Farbverlauf, Deckkraft, Glow und dunkle Kontur für besseren Kontrast.
- **Eigene Bibliothek** – Designs mit Namen speichern, aktualisieren, durchsuchen und löschen. Alles wird lokal im Browser (`localStorage`) gespeichert – kein Konto, kein Server.
- **Interaktive 3D-Aim-Arena** – Three.js-Szene mit Bloom, schwebenden Zielen, Maus-Aiming, Klick-Schuss, Punkten, Trefferquote, Serie, Pause und Reset.
- **Kontrast-Testszenen** – Neon City, Schnee, Wüste und Nacht als 2D-Szenen, um das Crosshair gegen unterschiedliche Hintergründe zu prüfen.
- **Export** – SVG (Vektor) und transparentes PNG mit 1024 × 1024 px.
- **Zufalls-Generator** – erzeugt mit einem Klick ein neues, sofort spielbares Crosshair.
- **Deutsche Oberfläche**, Tastenkürzel `Strg + S` zum Speichern und responsives Layout für Desktop, Tablet und Smartphone.
- **Windows-Desktop-App mit Overlay** – transparentes, immer sichtbares und klickdurchlässiges Crosshair-Overlay über allen Fenstern, inklusive Tray-Steuerung und einstellbarer Größe (32–320 px).

![Neon-City-Szenenmodus mit X-Strike-Preset](docs/screenshots/neon-city.png)

## Desktop-Overlay (Windows)

Die Desktop-App baut auf der Web-App auf und ergänzt ein eigenes Overlay-Fenster:

- immer im Vordergrund (`screen-saver`-Ebene), transparent und klickdurchlässig
- mittig auf dem Primärbildschirm, Größe live in der App einstellbar
- Schalter im Editor unter **Desktop-Overlay**; zusätzlich über das Tray-Symbol steuerbar
- die App beendet sich, wenn das Editor-Fenster geschlossen wird (vorher Overlay deaktivieren oder Tray-Menü **Beenden** nutzen)

**Wichtig für Spiele:** Das Overlay funktioniert in **Borderless- oder Fenstermodus**, weil es ein normales, always-on-top Fenster ist. Exklusives Vollbild kann das Overlay verdecken. Das Overlay greift nicht in Spiele ein, liest keinen Spielspeicher und umgeht keine Anti-Cheat-Systeme – bitte nur dort einsetzen, wo externe Overlays erlaubt sind.

### Installation

1. Auf der [Releases-Seite](https://github.com/INDDYtran/Cross-Air-X-Evolution-3D/releases/latest) entweder den **Installer** (`CrossAir-X-Evolution-3D-Setup-*.exe`) oder die **Portable-Version** (`CrossAir-X-Evolution-3D-*-Portable.exe`) herunterladen.
2. Die Portable-Version benötigt keine Installation.
3. Die Builds sind nicht code-signiert; Windows SmartScreen kann deshalb beim ersten Start eine Bestätigung verlangen (*Weitere Informationen → Trotzdem ausführen*).

## Bedienung

| Aktion | So geht’s |
| --- | --- |
| Preset wählen | Linke Bibliothek anklicken |
| Anpassen | Rechter Editor: Form, Regler, Farben, Effekte |
| Eigenes Design speichern | **Speichern** oben rechts (oder `Strg + S`), Namen vergeben |
| Design ändern | Eigenes Design auswählen, anpassen und erneut speichern |
| Exportieren | **SVG** (Vektor) oder **PNG** (1024 px, transparent) oben rechts |
| 3D-Arena | Maus bewegen zum Zielen, klicken zum Schießen; Pause/Reset unten rechts |
| Overlay (Desktop-App) | Im Editor unter **Desktop-Overlay** aktivieren, Größe wählen |

## Entwicklung

**Voraussetzungen:** Node.js ≥ 20.19 (empfohlen: Node 24 LTS) und npm.

```bash
npm install        # Abhängigkeiten installieren
npm run dev        # Web-App im Dev-Server (http://localhost:5173)
npm run build      # Typprüfung + Produktions-Build nach dist/
npm run preview    # Produktions-Build lokal ansehen
npm test           # Unit-Tests (Vitest)
npm run icons      # Icons & Web-Manifest neu erzeugen
```

### Desktop-App (Electron)

```bash
npm run electron:dev     # Vite-Dev-Server + Electron mit Hot Reload
npm run electron:start   # Produktions-Build starten
npm run dist:win         # Windows-Builds (Installer + Portable) nach release/
```

Die Windows-Builds werden mit `electron-builder` erzeugt. In GitHub Actions läuft das automatisch über den Workflow **Desktop Release**, sobald ein Tag `v*` gepusht wird (z. B. `git tag v1.0.0 && git push origin v1.0.0`). Der Workflow **Deploy to GitHub Pages** veröffentlicht die Web-App bei jedem Push auf `main`.

## Technik

| Bereich | Eingesetzt |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8 |
| 3D / Effekte | Three.js (`EffectComposer`, `UnrealBloomPass`) |
| Icons / Fonts | lucide-react, Orbitron, Space Grotesk, JetBrains Mono (lokal gebündelt) |
| Tests | Vitest |
| Desktop | Electron, electron-builder, eigenes Preload/IPC für das Overlay |
| Icons | sharp + png-to-ico (`scripts/generate-icons.mjs`) |

Das Crosshair wird zentral in [`src/lib/crosshair.ts`](src/lib/crosshair.ts) als validierter SVG-String erzeugt (`buildCrosshairSvg`) und für Preset-Thumbnails, HUD-Vorschau, Export und Overlay wiederverwendet. Alle Eingaben werden über `sanitizeConfig` normalisiert und begrenzt.

### Projektstruktur

```text
├─ .github/workflows/        # Pages-Deploy & Windows-Release
├─ build/                    # App-Icons (.png, .ico) für Electron
├─ docs/screenshots/         # Screenshots für dieses README
├─ electron/                 # Electron-Main-Prozess & Preload-Bridge
├─ public/                   # Favicon, Web-Manifest, PWA-Icons
├─ scripts/generate-icons.mjs
├─ src/
│  ├─ components/            # Sidebar, Editor, Vorschau, 3D-Arena, Dialoge …
│  ├─ lib/
│  │  ├─ crosshair.ts        # Typen, Presets, SVG-Builder, Sanitizing
│  │  ├─ storage.ts          # localStorage-Schema & Boot-State
│  │  ├─ export.ts           # PNG-/SVG-Export
│  │  └─ *.test.ts           # Unit-Tests
│  ├─ App.tsx, main.tsx, styles.css
│  └─ overlay.ts, overlay.css
├─ index.html, overlay.html
└─ vite.config.ts, tsconfig.json, package.json
```

## Daten & Datenschutz

Die App arbeitet vollständig lokal. Presets, eigene Crosshairs und Overlay-Einstellungen liegen ausschließlich im `localStorage` des Browsers bzw. im Electron-App-Profil. Es werden keine Daten an Server gesendet, keine Telemetrie erhoben und keine externen Schriftarten oder Skripte geladen.

## Lizenz

[MIT](LICENSE) © 2026 INDDYtran
