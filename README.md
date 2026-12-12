# Crew Academy · Prototyp

Klickbarer Prototyp einer internen Lernplattform für Cockpit, Kabine, Ground und Technik (Flotte Embraer E1 und E2).
Die Plattform beantwortet zuerst eine Frage: **Was muss ich tun, und bis wann?**

Online ansehen: <https://djsunji.github.io/helvetic/> (GitHub Pages, Branch `main`, Ordner `/`)

Alle Inhalte, Namen und Zahlen sind erfundene Beispiele. Die Anmeldung mit Microsoft (Entra ID, früher Azure AD) ist nur simuliert, es gibt noch kein Backend.

## Starten

Kein Build nötig. Im Ordner einen kleinen Webserver starten und im Browser öffnen:

```
python3 -m http.server 8000
```

Dann <http://localhost:8000> aufrufen. Das 3D-Modell lädt three.js (r147) von einem CDN und braucht dafür Internet.

## Was drin ist

- **Start:** grosse Karte „Als Nächstes“ mit Fortschritt, danach fällige Trainings, Manuals, Gültigkeiten und eine Zeitleiste für die nächsten 12 Monate
- **Trainings und Katalog:** zugewiesene Pflichttrainings nach Funktion, dazu alle freiwilligen Trainings
- **Training-Player:** Lernvideo mit Kapiteln und Untertiteln (Vorspulen gesperrt), Folien aus PowerPoint, Übung „Kritische Flächen“ am 3D-Modell, Manual-Abschnitt mit Lesebestätigung, Abschlusstest und Nachweis
- **Manuals:** immer nur die gültige Revision, Änderungen am Rand markiert, Vergleich mit der Vorrevision, Lesebestätigung, offline auf dem iPad
- **3D und Abläufe:** Ablauf Enteisung als Diagramm, Walkaround an der E195-E2 in 3D mit Winterhinweisen
- **Nachweise:** alle Trainings, Checks und Lizenzen mit Gültigkeit
- **Verwaltung** (Training-Abteilung): Compliance-Übersicht nach Gruppe und Training, Inhalte und Regeln (Zielgruppen, Gültigkeit, Erinnerungen, Upload von Videos und PowerPoints)

Design nach den Corporate-Design-Richtlinien der Airline: Rot #E4032E, Schwarz, Dunkelgrau #40494F, Hellgrau #848687 und Weiss, Schrift Sailec (sonst Arial), eckige Formen ohne Farbverläufe, rote Versal-Titel und Bild-Banner aus dem 3D-Modell. Auf dem Handy mit Tab-Leiste unten. Immer heller Hintergrund, auch wenn das Gerät auf dunkel eingestellt ist.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `index.html` | Seitengerüst |
| `styles.css` | Gestaltung |
| `data.js` | Beispieldaten (Trainings, Manuals, Person, Compliance) |
| `art.js` | Icons und Illustrationen |
| `app.js` | Logik: Seiten, Navigation, Player, Manual-Leser, Verwaltung |
| `e2.html` | 3D-Modell der E195-E2, als iframe eingebunden |
| `img/` | Bilder aus dem 3D-Modell für Startseite und Anmeldung |
| `werkzeug/build_e2.py` | erzeugt `e2.html` aus dem Modell in [djsunji/3dshizzl](https://github.com/djsunji/3dshizzl) |

## 3D-Modell neu erzeugen

Das Modell stammt aus `djsunji/3dshizzl` (Ordner `e195-e2`). Für den Prototyp ohne ATPLReady-Logo, mit rotem Seitenleitwerk und weissem Schweizerkreuz, Fahrwerk ausgefahren, dazu eine kleine Schnittstelle (postMessage) für Walkaround und Übung.

```
python3 werkzeug/build_e2.py ../3dshizzl/e195-e2/index.html e2.html
```
