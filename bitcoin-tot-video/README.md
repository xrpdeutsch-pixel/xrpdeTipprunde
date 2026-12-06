# Bitcoin ist tot. – animiertes Chart-Video (Hochformat)

Remotion-Projekt, 1080×1920 (9:16), 30 fps, ~44 s. Render in 4K (2160×3840) mit `--scale=2`.

## Inhalte ändern
Alles steht in `src/data.json`: Schlagzeilen, Jahre, Tiefs/Hochs (Preis + Zeitpunkt), Titel, Schluss-Text, Disclaimer.
Das Tempo steht in `src/timeline.ts` → `P` (Frames pro Abschnitt).
Der Kursverlauf zwischen den genannten Punkten ist **stilisiert** und zeigt keine echten Tagesdaten. Die Punkte selbst werden exakt getroffen.

## Befehle
```bash
npm install
npm run audio        # Musik + Sounds neu erzeugen (nach Änderungen an Daten/Tempo)
npm run studio       # Vorschau im Browser
npm run render:hd    # 1080×1920
npm run render       # 4K 2160×3840
```
Ohne Internet für den Browser-Download: `REMOTION_BROWSER=/pfad/zu/chrome-headless-shell npm run render`.

Die Musik und alle Sounds werden in `scripts/gen_audio.py` synthetisch erzeugt (keine fremden Samples, also lizenzfrei).
