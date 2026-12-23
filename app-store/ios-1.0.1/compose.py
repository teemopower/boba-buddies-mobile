import base64, os
from playwright.sync_api import sync_playwright
R="/home/claude/shots/raw"; O="/home/claude/shots/out"; os.makedirs(O,exist_ok=True)
FONT="/home/claude/shots/node_modules/@fontsource/nunito/files/nunito-latin-900-normal.woff2"
FONT8="/home/claude/shots/node_modules/@fontsource/nunito/files/nunito-latin-800-normal.woff2"
def b64(p): return "data:image/png;base64,"+base64.b64encode(open(p,'rb').read()).decode()
F=b64(FONT).replace("image/png","font/woff2"); F8=b64(FONT8).replace("image/png","font/woff2")
SLOTS=[("1","Your cute virtual pet","1-room"),("2","Feed, bathe &amp; tuck them in","2-feed"),
       ("3","Watch them grow up",None),("4","Play 3 mini-games","4-game"),
       ("5","Collect all 10 buddies","5-pals"),("6","No ads. No account. Offline.","6-calm")]
SIZE={"phone":(1320,2868),"ipad":(2064,2752)}
def page(dev, slot, cap, raw):
    W,H=SIZE[dev]; k=W/1320 if dev=="phone" else 1.0
    fs = 118 if dev=="phone" else 132
    shotw = 1160 if dev=="phone" else 1760
    body=""
    if raw:
        body=f'<img class="shot" src="{b64(f"{R}/{dev}-{raw}.png")}" style="width:{shotw}px">'
    else:
        labs=[("egg","Egg"),("baby","Baby"),("adult","Sparkly adult ✨")]
        img=lambda n,w: f'<img class="card" src="{b64(f"{R}/{dev}-3crop-{n}.png")}" style="width:{w}px">'
        if dev=="phone":
            body='<div class="grow">'+''.join(f'<div class="step"><div class="lab">{l}</div>{img(n,700)}</div>'+('<div class="arrow">▼</div>' if i<2 else '') for i,(n,l) in enumerate(labs))+'</div>'
        else:
            body=('<div class="grow"><div style="display:flex;gap:60px;align-items:flex-end">'
                  f'<div class="step"><div class="lab">Egg</div>{img("egg",840)}</div><div class="arrow" style="align-self:center">▶</div>'
                  f'<div class="step"><div class="lab">Baby</div>{img("baby",840)}</div></div>'
                  f'<div class="arrow">▼</div><div class="step"><div class="lab">Sparkly adult ✨</div>{img("adult",1240)}</div></div>')
    badges=""
    if slot=="6":
        badges='<div class="badges"><span>🚫 No ads</span><span>🙅 No account</span><span>✈️ Works offline</span></div>'
    return f"""<!doctype html><html><head><style>
@font-face{{font-family:N;src:url({F})}} @font-face{{font-family:N8;src:url({F8})}}
html,body{{margin:0;width:{W}px;height:{H}px;overflow:hidden}}
body{{background:linear-gradient(180deg,#ffe3ec 0%,#fff3ea 55%,#fff7f2 100%);display:flex;flex-direction:column;align-items:center;font-family:N}}
h1{{font-family:N;font-size:{fs}px;line-height:1.08;color:#a44a5e;text-align:center;margin:{150 if dev=='phone' else 150}px 70px 0;letter-spacing:-1px}}
.badges{{display:flex;gap:18px;margin-top:44px}} .badges span{{font-family:N8;font-size:{42 if dev=='phone' else 58}px;color:#7c3f4d;background:#fff;border:5px solid #f3c6d3;border-radius:999px;padding:14px 26px}}
.shot{{margin-top:{90 if slot!='6' else 70}px;border-radius:64px;border:8px solid #fff;box-shadow:0 30px 80px rgba(164,74,94,.25)}}
.grow{{margin-top:70px;display:flex;flex-direction:column;align-items:center}}
.step{{display:flex;flex-direction:column;align-items:center}} .lab{{font-family:N8;font-size:{60 if dev=='phone' else 66}px;color:#7c3f4d;margin-bottom:14px}}
.card{{border-radius:44px;border:7px solid #fff;box-shadow:0 20px 50px rgba(164,74,94,.22)}}
.arrow{{font-size:56px;color:#e89bb4;margin:14px 0 10px}}
</style></head><body><h1>{cap}</h1>{badges}{body}</body></html>"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--headless=new"])
    for dev,(W,H) in SIZE.items():
        pg=b.new_page(viewport={"width":W,"height":H},device_scale_factor=1)
        for slot,cap,raw in SLOTS:
            pg.set_content(page(dev,slot,cap,raw)); pg.wait_for_timeout(400)
            pg.screenshot(path=f"{O}/{dev}-{slot}.png")
    b.close()
