import asyncio,os,sys,qrcode,qrcode.image.svg,io
from playwright.async_api import async_playwright
q=qrcode.QRCode(border=0,error_correction=qrcode.constants.ERROR_CORRECT_M); q.add_data('https://bansesd306.github.io/du-verpasst-was/'); q.make(); M=q.get_matrix(); n=len(M)
QR=f'<svg viewBox="-2 -2 {n+4} {n+4}" width="330" height="330" shape-rendering="crispEdges" style="border-radius:22px"><rect x="-2" y="-2" width="{n+4}" height="{n+4}" fill="#f4f6fb"/><path fill="#0b1121" d="'+''.join(f'M{x} {y}h1v1h-1z' for y in range(n) for x in range(n) if M[y][x])+'"/></svg>'
CSS="""*{animation:none!important;transition:none!important} html,body{background:transparent!important;margin:0} #b{position:fixed;inset:0;width:1920px;height:1080px;z-index:99999;color:#fff}
.tr-g{position:absolute;left:0;right:0;text-align:center;font:800 104px/1.12 'Bricolage Grotesque';font-stretch:75%;font-variation-settings:'opsz' 96,'wdth' 80;letter-spacing:.5px;text-shadow:0 3px 26px rgba(0,0,0,.75),0 1px 4px rgba(0,0,0,.6)}
.tr-t{font:800 190px/1 'Bricolage Grotesque';font-variation-settings:'opsz' 96,'wdth' 75;text-transform:uppercase;letter-spacing:2px;white-space:nowrap;color:#eef2fb} .tr-t i{font-style:italic;margin:0 .16em 0 -.02em}
.tr-k{font:500 44px/1.35 'Bricolage Grotesque';color:#c5cde0}
.tr-bl{display:inline-block;background:#202c33;border-radius:10px 34px 34px 34px;padding:26px 40px 24px;font:400 76px/1.25 Inter,system-ui;color:#e9edef;text-align:left} .tr-bl b{display:block;font:600 40px/1.3 Inter,system-ui;color:#f5a623}"""
T={
 't1':'<div class="tr-g" style="top:478px">Freitag, 20 Uhr.</div>',
 't2':'<div class="tr-g" style="top:850px">Montag ist die Klausur.</div>',
 't3':'<div class="tr-g" style="top:850px">Heute ist die Party.</div>',
 't4':'<div class="tr-g" style="top:830px;font-size:150px">Geh hin.</div>',
 't5':'<div class="tr-g" style="top:470px;right:auto;left:150px;text-align:left;font-size:150px">Oder bleib.</div>',
 't6':'<div class="tr-g" style="top:478px">Egal, was du machst:</div>',
 't7':'<div style="position:absolute;left:0;right:0;top:438px;text-align:center"><div class="tr-bl"><b>Jonas</b>du verpasst was.</div></div>',
 't8':'<div class="tr-t" style="position:absolute;left:0;right:0;top:440px;text-align:center">Du <i>verpasst</i> was</div>',
 't9':'<div class="tr-g" style="top:850px">Ein Wochenende. Drei Enden.</div>',
 'ende':f'<div style="position:absolute;left:170px;top:330px"><div class="tr-t" style="font-size:156px">Du <i>verpasst</i> was</div><div class="tr-k" style="margin-top:34px">Ein Spiel über FoMO.<br>Eine halbe Stunde, mit Kopfhörern.</div></div><div style="position:absolute;right:170px;top:330px;width:330px;text-align:center">{QR}<div class="tr-k" style="font-size:25px;margin:16px -90px 0;white-space:nowrap">bansesd306.github.io/du-verpasst-was</div></div>',
}
HOCH='hoch' in sys.argv; Z='hoch/' if HOCH else ''; VP=(720,1280) if HOCH else (1920,1080)
if HOCH:
    os.makedirs('hoch',exist_ok=True); CSS+='#b{width:720px!important;height:1280px!important}.tr-g{font-size:74px!important}.tr-t{font-size:104px!important}.tr-k{font-size:32px}.tr-bl{font-size:58px;padding:22px 32px}.tr-bl b{font-size:32px}'
    T.update({'t1':T['t1'].replace('478px','590px'),'t2':T['t2'].replace('850px','1000px'),'t3':T['t3'].replace('850px','1000px'),'t4':T['t4'].replace('830px;font-size:150px','960px;font-size:110px!important'),'t5':'<div class="tr-g" style="top:34px">Oder bleib.</div>','t6':'<div class="tr-g" style="top:550px">Egal, was<br>du machst:</div>','t7':T['t7'].replace('438px','540px'),'t8':T['t8'].replace('440px','580px'),'t9':'<div class="tr-g" style="top:1000px">Ein Wochenende.<br>Drei Enden.</div>','ende':f'<div style="position:absolute;left:0;right:0;top:250px;text-align:center"><div class="tr-t">Du <i>verpasst</i> was</div><div class="tr-k" style="margin:24px 0 70px">Ein Spiel über FoMO.<br>Eine halbe Stunde, mit Kopfhörern.</div>{QR}<div class="tr-k" style="font-size:27px;margin-top:20px">bansesd306.github.io/du-verpasst-was</div></div>'})
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']); g=await b.new_page(viewport={'width':VP[0],'height':VP[1]}); await g.goto('http://localhost:8821/index.html?probe=an'); await g.wait_for_timeout(800)
        await g.evaluate("()=>{ for(const e of [...document.body.children]) e.remove(); const d=document.createElement('div'); d.id='b'; document.body.appendChild(d); }"); await g.add_style_tag(content=CSS)
        for k,h in T.items():
            await g.evaluate("h=>document.getElementById('b').innerHTML=h",h); await g.evaluate("document.fonts.ready"); await g.wait_for_timeout(250); await g.screenshot(path=Z+k+'.png',omit_background=True)
        await b.close()
asyncio.run(m())
