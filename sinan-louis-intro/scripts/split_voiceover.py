"""Cuts the voiceover recording into its 10 lines (by pauses) -> public/audio/vo/lineN.wav
and writes src/config/voiceover.json (text + duration). python3 scripts/split_voiceover.py"""
import json, subprocess
import numpy as np
from scipy.io import wavfile
SR = 48000
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/audio/vo/voiceover_raw.mp3', '-ac', '2', '-ar', str(SR), 'out/vo_raw.wav'], check=True)
sr, x = wavfile.read('out/vo_raw.wav'); x = x.astype(float) / 32768
# segment boundaries (seconds) found with silencedetect
SEG = [(0.0, 2.95), (3.20, 6.24), (6.30, 10.45), (10.83, 11.96), (12.19, 13.33), (13.55, 14.92), (15.20, 17.27), (17.48, 20.18), (20.50, 22.66), (22.92, 25.62)]
TEXT = ['Manche suchen Gold …', '… wir auch! Haha.', 'Aber vor allem suchen wir das Beste – auch aus deiner Stadt!', 'Jedes Land.', 'Jede Kultur.', 'Jedes Gericht.',
        'Eine Welt. Zwei Freunde. Ein Ziel …', '… und viele Diskussionen.', 'Der Deutsche … und der Türke.', 'Sinan und Louis – Food-Reise!']
peak = np.abs(x).max()
meta = []
for i, ((a, b), t) in enumerate(zip(SEG, TEXT)):
    seg = x[int(a * SR): int(b * SR)].copy()
    f = int(0.03 * SR)
    seg[:f] *= np.linspace(0, 1, f)[:, None]; seg[-f:] *= np.linspace(1, 0, f)[:, None]
    seg = seg / peak * 0.95
    wavfile.write(f'public/audio/vo/line{i + 1}.wav', SR, (seg * 32767).astype(np.int16))
    meta.append({'file': f'audio/vo/line{i + 1}.wav', 'text': t, 'dur': round(b - a, 3)})
json.dump(meta, open('src/config/voiceover.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps(meta, ensure_ascii=False))
