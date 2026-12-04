# SINAN & LOUIS – FOOD-REISE · Intro (Remotion)

Vollständig animiertes, renderbares Intro im Stil einer historischen Schatzkarte.
4K UHD (3840 × 2160), 16:9, 30 fps, Export als MP4 (H.264).

Länge: **universell (5 Länder) ca. 26 s**, **länderspezifisch ca. 20 s**. Die Länge ergibt sich automatisch aus der Anzahl der Länder; das Tempo steht zentral in `src/timeline.ts` → `PACE` (z. B. `perStop: 96` = 3,2 s pro Land).

## Ablauf

| Zeit | Szene | Inhalt |
|---|---|---|
| 0–7 s | **Die Reise beginnt** | Aus dem Dunkel: ein ledergebundenes Kartenbuch mit Goldprägung und eurem Logo als Medaillon. Ein Goldglanz wandert über die Prägung, das Logo glüht rot. Mit tiefem Schlag öffnen sich die beiden Buchdeckel wie Flügeltüren, goldenes Licht strömt heraus, die Weltkarte liegt offen, die Kompassrose dreht sich ein. Dann fliegt die Kamera tief über die Karte nach Deutschland. |
| 7–22 s | **Die Food-Reise** | Ein Propellerflugzeug fliegt die rote, gestrichelte Route ab, die Kamera folgt mit Zoom-, Neige- und Rollbewegungen. Bei jeder Ankunft: rotes Pinsel-X mit Farbspritzern, Einschlag mit Kamerawackler, das Land wird markiert, die Flagge erscheint, der Ländername wird in Kartenschrift geschrieben, die Gerichte zeichnen sich als Tusche-und-Aquarell-Illustration auf das Pergament. |
| 22–26 s | **Die große Enthüllung** | Die Kamera fährt auf die ganze Weltkarte mit allen Routen, X-Markierungen und Gerichten zurück. „SINAN & LOUIS“ knallt als goldener 3D-Schriftzug herunter (Staub, Schockwelle, Blitz), „FOOD-REISE“ folgt als roter Gummistempel. Zum Schluss flutet schwarze Tinte das Bild – harter Schnitt ins Video. |

## Schnellstart

```bash
npm install
npm run studio          # Vorschau + Live-Bearbeitung im Browser (Remotion Studio)
npm run render          # Variante 1 (universell)  -> out/food-reise-universal.mp4 (4K)
npm run render:land     # Variante 2 (ein Land)    -> out/food-reise-land.mp4 (4K)
npm run render:preview  # schnelle Vorschau in 1280×720
```

Voraussetzung: Node.js 18+. Remotion lädt beim ersten Rendern automatisch Chrome Headless Shell.
(Alternativ einen lokalen Browser nutzen: `REMOTION_BROWSER=/pfad/zu/chrome-headless-shell npm run render`.)

Render-Dauer 4K: je nach Rechner ca. 15–40 min. Für mehr Tempo `--concurrency=8` (oder Anzahl CPU-Kerne) anhängen.

## Die zwei Varianten

Beide sind in `src/config/presets.ts` definiert und in Remotion Studio als eigene Komposition auswählbar:

- **FoodReiseUniversal** – Deutschland → Italien → Türkei → Libanon → Indien → Japan (Mexiko und Thailand sind ebenfalls fertig hinterlegt und können in `stops` ergänzt werden – jedes Land verlängert das Intro um 3,2 s)
- **FoodReiseLand** – Deutschland → ein Land (Standard: Türkei). Längerer, ruhigerer Flug, größere Gerichte, die einzeln nacheinander erscheinen, langsamer Kamera-Orbit.

### Für eine neue Folge das Land wechseln

In `src/config/presets.ts`:

```ts
export const LAND: IntroProps = {
  ...UNIVERSAL,
  variant: 'land',
  stops: ['japan'],          // <- hier das Land der Folge eintragen
};
```

Oder ohne Code: in Remotion Studio rechts im Props-Panel `stops` ändern und rendern.
Auch per Kommandozeile möglich:

```bash
npx remotion render FoodReiseLand out/japan.mp4 --props='{"stops":["japan"]}'
```

Nur bestimmte Gerichte zeigen: `dishOverride: { tuerkei: ['doener', 'baklava'] }`.

## Länder, Gerichte, Flaggen, Routen anpassen

Alles in `src/config/countries.ts`. Pro Land:

```ts
tuerkei: {
  name: 'Türkei',            // Beschriftung auf der Karte
  iso: '792',                // ISO-Ländercode -> Land wird beim Ankommen rot eingefärbt
  anchor: [33.0, 39.2],      // [Längengrad, Breitengrad] des roten X
  labelOffset: [0.5, -2.8],  // Position des Ländernamens relativ zum X (in Grad)
  flag: 'tr',
  dishes: [
    {dish: 'doener',  at: [24.5, 46.2], label: 'Döner'},
    {dish: 'adana',   at: [42.0, 44.8], label: 'Adana Kebap'},
    {dish: 'baklava', at: [47.5, 35.2], label: 'Baklava', scale: 0.9},
  ],
},
```

- **Reiseroute**: ergibt sich aus der Reihenfolge in `stops`. Die Bögen (nach Norden gewölbt wie Großkreise) und die Flugdauer (abhängig von der Distanz) werden automatisch berechnet.
- **Kamerafahrten**: werden automatisch aus Route und Gerichten berechnet (`src/timeline.ts` → `cameraAt`). Pro Land kann `viewWidth` gesetzt werden (größer = weiter herausgezoomt). Die Roll-Winkel pro Etappe stehen in `ROLLS`.
- **Gerichte**: 15 handgezeichnete Illustrationen in `src/dishes/Dishes.tsx`
  (`doener, adana, baklava, pizza, pasta, shawarma, hummus, sushi, ramen, tacos, burrito, padthai, mangorice, curry, naan`).
  Neues Gericht = neue Komponente im 200×200-Raster mit `<Ink>` (Tuschestrich, zeichnet sich selbst) und `<Wash>` (Aquarellfläche) und Eintrag in `DISH_ART`.
- **Flaggen**: `src/components/Markers.tsx` → `FlagArt` (de, tr, it, lb, jp, mx, th, in). Neue Flagge = neuer `case` im 30×20-Raster. Ausblenden: `showFlags: false`.
- **Neues Land**: Eintrag in `COUNTRIES` (ISO-Code-Liste: https://de.wikipedia.org/wiki/ISO-3166-1-Kodierliste, Spalte „numerisch“).

## Musik & Sound

- **Soundeffekte** (Pergament, Kompass, Zeichengeräusche, Flugzeug, Whooshes, Einschläge, Titel-Impact, Stempel, Riser, Outro) sind **selbst synthetisiert** (`scripts/gen_sfx.py`) – keine fremden Samples, daher keine Lizenzfragen. Sie werden automatisch aus der Timeline getimt, passen also auch nach Länderwechsel.
- **Musik** ist bewusst **nicht** enthalten: Epische Orchestermusik muss lizenziert werden (z. B. Artlist, Epidemic Sound, Musicbed, Audio Network – Lizenz für YouTube/Social prüfen).
  Datei nach `public/audio/music.mp3` legen und in `presets.ts` `musicFile: 'audio/music.mp3'` setzen.
  Schnittpunkte für die Musik (universell): Buch öffnet bei 3,2 s, Ankunft der Länder (Impacts), **Titel-Hit bei ca. 22,9 s**, Stempel 1 s danach. Exakte Frames: `T.unfoldStart`, `T.titleHit`, `T.subHit` in `src/timeline.ts`.
- Lautstärke: `musicVolume`, `sfxVolume`; Effekte abschalten: `sfx: false`.
- Kein Voiceover enthalten – Platz für eure eigene Stimme.

## Weitere Schalter (Props)

| Prop | Wirkung |
|---|---|
| `title` / `subtitle` | Schriftzüge der Enthüllung |
| `showDishLabels` | Bildunterschriften unter den Gerichten |
| `showLogoSeal` | stempelt euer Logo zusätzlich als Wachssiegel neben den Titel (auf dem Buchcover ist es immer) |
| `outroTransition` | Tinten-Übergang ins Schwarz am Ende (aus = Titel bleibt stehen) |

## Technik

- **Remotion 4 + React**, alles Vektor (SVG) → gestochen scharf in 4K bei jedem Zoom.
- **Geografisch korrekte Karte**: Natural Earth 1:50m (`world-atlas`), Mercator-Projektion wie auf alten Seekarten, mit Gradnetz, Wende- und Äquatorlinie, Portolan-Kompasslinien und gravierten Küsten-Konturlinien.
- **3D**: echte CSS-3D-Transformationen (Aufklappen der Karte, Kameraneigung mit Perspektive).
- **Texturen**: prozedural erzeugtes Pergament mit Flecken, Fasern, Brandrändern und Faltkniffen (`scripts/gen_textures.py`), Filmkorn, Staubpartikel, warmes Licht, Vignette.
- Schriften (Open Font License): IM Fell English (historische Kartenschrift), Cinzel.

```
src/
  config/presets.ts      <- die zwei Varianten
  config/countries.ts    <- Länder, Gerichte, Positionen, Flaggen
  timeline.ts            <- Timing, Kamera, Flugbahnen
  FoodReise.tsx          <- Hauptkomposition
  components/            <- Karte, Kompass, Aufklappen, Flugzeug, Route, X, Titel, Licht, Outro, Sound
  dishes/                <- Gericht-Illustrationen
scripts/                 <- Textur- und Sound-Generatoren
public/                  <- Texturen, Schriften, Sounds, Logo
```
