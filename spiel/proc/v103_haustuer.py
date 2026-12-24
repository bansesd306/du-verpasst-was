# 24.12.2026: Die Haustür-Aufnahme (Pixabay 586825) bricht 0,3 s nach dem Knall mitten im Nachhall ab (−24 dB → nichts).
# Hier klingt sie im Hausflur aus: kurzer künstlicher Nachhall (0,9 s) leise dazu, die abgeschnittene Kante weich ausgeblendet.
import pathlib, subprocess
import numpy as np
H = pathlib.Path(__file__).resolve().parent.parent; SR = 44100; rng = np.random.default_rng(3)
roh = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(H / 'ton_neu/haustuer_original.mp3'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
a = np.frombuffer(roh, np.float32).reshape(-1, 2).copy()
ende = int(np.nonzero(np.abs(a).max(1) > .002)[0][-1]); a = a[:ende]; n = int(.13 * SR); a[-n:] *= np.cos(np.linspace(0, np.pi / 2, n))[:, None]
lang = int(1.1 * SR); t = np.arange(lang) / SR; aus = np.zeros((len(a) + lang, 2), np.float32); aus[:len(a)] = a; N = 1 << int(np.ceil(np.log2(len(a) + lang)))
for k in range(2):
    ir = rng.standard_normal(lang) * np.exp(-6.9 * t / .9) * (1 - np.exp(-t / .012)); F = np.fft.rfft(ir, N); f = np.fft.rfftfreq(N, 1 / SR); F *= 1 / (1 + (f / 1900) ** 2) * (f / 90) ** 2 / (1 + (f / 90) ** 2)   # Hausflur: dumpfer Hall ohne Rumpeln
    nass = np.fft.irfft(np.fft.rfft(a[:, k], N) * F, N)[:len(aus)]
    aus[:, k] += nass * (.11 * np.sqrt((a[:, k] ** 2).max()) / np.abs(nass).max())
aus = aus[:int(1.5 * SR)]; fade = int(.25 * SR); aus[-fade:] *= np.linspace(1, 0, fade)[:, None]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '128k', str(H / 'dist/ton/haustuer.mp3')], input=np.clip(aus, -1, 1).astype(np.float32).tobytes(), check=True)
