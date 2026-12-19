# Crew Academy · Prototyp

Klickbarer Prototyp einer internen Lernplattform für Cockpit, Kabine, Ground und Technik (Flotte Embraer E1 und E2).
Die Plattform beantwortet zuerst eine Frage: **Was muss ich tun, und bis wann?**

Online ansehen: <https://djsunji.github.io/helvetic/> (passwortgeschützt)

Alle Inhalte, Namen und Zahlen sind erfundene Beispiele. Die Anmeldung mit Microsoft (Entra ID, früher Azure AD) ist nur simuliert, es gibt noch kein Backend.

## Passwortschutz

GitHub Pages kann selbst kein Passwort abfragen. Darum ist die Seite verschlüsselt: `index.html` enthält den ganzen Prototyp als verschlüsselten Text (AES-256-GCM, Schlüssel aus dem Passwort über PBKDF2-SHA-256 mit 600 000 Runden). Erst nach Eingabe des Passworts entschlüsselt der Browser den Inhalt.

- Fotos, Logo und Passwort liegen **nicht** im Repository. Ohne Passwort ist von der internen Version nur verschlüsselter Text zu sehen.
- „Auf diesem Gerät merken“ speichert den Schlüssel im Browser. Wird die Seite mit einem neuen Passwort gebaut, fragt sie wieder.
- Der Quellcode in `_quelle/` ist neutral (ohne Fotos und Logo). Weil das Repository öffentlich ist, kann ihn jeder lesen; GitHub Pages veröffentlicht den Ordner aber nicht als Seite.

## Interne Version bauen

Node.js 18 oder neuer, keine weiteren Pakete:

```
node werkzeug/intern-bauen.mjs --quelle _quelle --fotos PFAD/fotos --passwort-datei PFAD/passwort.txt --aus index.html
```

Im Ordner `fotos` (alles optional): `band.jpg` (Kopfbild), `login.jpg` (Anmeldeseite), `walk.jpg` (Walkaround-Kachel), `nose.jpg` und `heck.jpg` (Walkaround-Prüfpunkte), `c-<kurs-id>.jpg` für das Titelbild eines Kurses (z. B. `c-winter.jpg`), `icon.svg` mit `icon-32.png` und `icon-180.png` (Icon oben links, im Browser-Tab und auf dem Handy) sowie `logo.svg` oder `logo.png` für einen Schriftzug. Bilder nur dort einsetzen, wo sie zum Thema passen. Fotos vorher auf etwa 1600 bis 2000 px Breite verkleinern.

## Neutrale Version lokal starten

```
cd _quelle
python3 -m http.server 8000
```

Dann <http://localhost:8000> aufrufen.

## Was drin ist

- **Start:** grosse Karte „Als Nächstes“ mit Fortschritt, danach fällige Trainings, Gültigkeiten und eine Zeitleiste für die nächsten 12 Monate
- **Trainings und Katalog:** zugewiesene Pflichttrainings nach Funktion, dazu alle freiwilligen Trainings
- **Training-Player:** Lernvideo mit Kapiteln und Untertiteln (Vorspulen gesperrt), Folien aus PowerPoint, Übung „Kritische Flächen“, Manual-Abschnitt mit Lesebestätigung, Abschlusstest und Nachweis
- **Abläufe:** Ablauf Enteisung als Diagramm, Walkaround E195-E2 mit 8 Prüfpunkten und Winterhinweisen
- **Nachweise:** alle Trainings, Checks und Lizenzen mit Gültigkeit
- **Verwaltung** (Training-Abteilung): Compliance-Übersicht nach Gruppe und Training, Inhalte und Regeln (Zielgruppen, Gültigkeit, Erinnerungen, Upload von Videos und PowerPoints)

Design: Apple „Liquid Glass“ auf Basis von Entwurf 3. Karten, Navigation, Knöpfe und Tab-Leiste sind echtes Glas: Unschärfe plus Lichtbrechung an den Rändern (SVG-Displacement, `_quelle/glass.js`). Die Lichtbrechung läuft in Chrome und Edge, Safari und Firefox zeigen dasselbe Glas ohne Brechung. Fokus nur auf E-Learnings (Start, Trainings, Katalog, Nachweise), keine Manuals oder Lesebestätigungen. Rot #E4032E nur als Akzent, Schrift Figtree, immer heller Grundton.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `index.html` | Passwort-Seite mit dem verschlüsselten Prototyp (wird gebaut, nicht von Hand ändern) |
| `_quelle/index.html` | Seitengerüst |
| `_quelle/styles.css` | Gestaltung |
| `_quelle/data.js` | Beispieldaten (Trainings, Manuals, Person, Compliance) |
| `_quelle/art.js` | Icons und Kursbilder |
| `_quelle/brand.js` | Marke: neutral leer, die interne Version setzt Logo und Fotos ein |
| `_quelle/app.js` | Logik: Seiten, Navigation, Player, Verwaltung |
| `_quelle/glass.js` | Glas-Effekt: Lichtbrechung pro Element (Chrome/Edge) |
| `werkzeug/intern-bauen.mjs` | baut und verschlüsselt die interne Version |


## PBN-Modell (pbn/)

`pbn/index.html` ist das interaktive 3D-Modell „PBN: RNAV, RNP, RF Legs & LPV“ aus [djsunji/3dshizzl](https://github.com/djsunji/3dshizzl/tree/main/pbn), für die Crew Academy umgebaut: Rot/Weiss, immer hell, Schrift Figtree, Marke „Crew Academy“, eigene Lackierung ohne Logo. Das Original in 3dshizzl bleibt unverändert. three.js 0.147 (MIT) liegt in `pbn/lib/`, damit die Seite ohne CDN läuft. In der Plattform ist es das freiwillige Training „PBN: RNP-Anflüge in 3D“.

Neu bauen, wenn sich das Original ändert:

```sh
python3 werkzeug/pbn-umbauen.py <pfad>/3dshizzl/pbn/index.html pbn/index.html
```
