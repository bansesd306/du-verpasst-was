#!/usr/bin/env python3
"""PROBE linkbild (24.12.): Vorschaubild, das WhatsApp & Co. beim Teilen des Links zeigen → dist/app/vorschau.jpg (1200×630, unter 300 KB)."""
import asyncio, pathlib
from playwright.async_api import async_playwright
D = pathlib.Path(__file__).resolve().parent.parent / 'dist'
HTML = '''<!DOCTYPE html><meta charset=utf-8><base href="%s/"><style>
@font-face{font-family:BG;src:url(fonts/bricolage.woff2) format('woff2');font-weight:200 800;font-stretch:75%% 100%%}
body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:#05070f;color:#fff}
.b{position:absolute;inset:0;background:url(img/K12.webp) 60%% 40%%/cover}
.d{position:absolute;inset:0;background:linear-gradient(90deg,rgba(4,6,14,.88) 0%%,rgba(4,6,14,.55) 40%%,rgba(4,6,14,0) 66%%)}
h1{position:absolute;left:64px;top:70px;margin:0;font:800 136px/.92 BG;font-stretch:75%%;font-variation-settings:"opsz" 96,"wdth" 75;text-transform:uppercase}
h1 i{display:inline-block;font-style:normal;transform:skewX(-9deg)}
p{position:absolute;left:68px;bottom:66px;margin:0;font:500 40px/1.35 BG;color:#dfe6f5}
</style><div class=b></div><div class=d></div><h1>Du<br><i>verpasst</i><br>was</h1><p>Montag ist die Klausur.<br>Heute ist die Party.</p>''' % D.as_uri()
async def m():
    t = D / '_linkbild.html'; t.write_text(HTML, encoding='utf-8')
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--allow-file-access-from-files']); g = await b.new_page(viewport={'width': 1200, 'height': 630})
            await g.goto(t.as_uri()); await g.evaluate('document.fonts.ready'); await g.wait_for_timeout(500); await g.screenshot(path=str(D / 'app' / 'vorschau.jpg'), type='jpeg', quality=86); await b.close()
    finally: t.unlink()
asyncio.run(m())
