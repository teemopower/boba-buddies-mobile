"""Raw in-game captures of the Boba Buddies 1.0.1 web build for the App Store screenshots."""
import json, sys, time, threading, functools, http.server
from playwright.sync_api import sync_playwright
DIST="/tmp/bbweb"; OUT="/home/claude/shots/raw"
ALL=['momo','kiki','boba','yuki','taro','purin','sora','miso','hana','nori']
s=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=DIST))
s.RequestHandlerClass.log_message=lambda *a:None
threading.Thread(target=s.serve_forever,daemon=True).start(); URL=f"http://127.0.0.1:{s.server_address[1]}/"
DEV={"phone":dict(viewport={"width":440,"height":800},device_scale_factor=3),
     "ipad":dict(viewport={"width":744,"height":800},device_scale_factor=2.5)}

def seed(pg, **o):
    pg.evaluate("""([o, all]) => {
      const d = JSON.parse(localStorage.getItem('bobaBuddiesMobile')); const sv = d.state.save; const now = Date.now();
      sv.ownedPets = o.owned ?? all; sv.activePet = o.pet ?? 'momo'; sv.coins = o.coins ?? 185;
      sv.shop.bg = o.bg ?? null; sv.shop.owned = ['garden','night','bow','starToy'];
      for (const p of Object.values(sv.pets)) {
        p.bornAt = now - (o.ageMs ?? 5*86400000); p.careMistakes = 0;
        p.meters = Object.assign({hunger:92,thirst:90,energy:88,happiness:96,cleanliness:94,health:98}, o.meters||{});
        p.lightsOut = !!o.sleep; p.lastSeen = now; p.lastInteract = now; p.hatOn = !!o.hat;
        p.streak = {lastDay: null, count: 0}; p.pottyPending=false; p.mess=false; p.tantrumUntil=0;
      }
      localStorage.setItem('bobaBuddiesMobile', JSON.stringify(d));
    }""", [o, ALL])

def fresh(b, dev, **o):
    ctx=b.new_context(**DEV[dev]); pg=ctx.new_page()
    pg.goto(URL); pg.wait_for_selector("text=Momo", timeout=30000); pg.wait_for_timeout(500)
    seed(pg, **o); pg.reload(); pg.wait_for_selector("text=Boba Buddies", timeout=30000); pg.wait_for_timeout(2500)
    return ctx, pg

def tab(pg, name): pg.get_by_text(name, exact=True).last.click(); pg.wait_for_timeout(1200)

with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--headless=new"])
    for dev in ["phone","ipad"]:
        # 1 happy close up, garden room, bow
        c,pg=fresh(b,dev,bg="garden",hat=True); pg.locator("[data-testid=btn-pet]").click() if pg.locator("[data-testid=btn-pet]").count() else None
        pg.wait_for_timeout(600); pg.screenshot(path=f"{OUT}/{dev}-1-room.png"); c.close()
        # 2 feeding
        c,pg=fresh(b,dev,pet="kiki",meters={"hunger":45,"happiness":80}); pg.get_by_text("Meal").first.click(); pg.wait_for_timeout(700)
        pg.screenshot(path=f"{OUT}/{dev}-2-feed.png"); c.close()
        # 3 growth: egg, baby, sparkle adult
        for nm,age in [("egg",1000),("baby",3*3600*1000),("adult",5*86400000)]:
            c,pg=fresh(b,dev,ageMs=age); 
            if nm=="egg":
                # keep it an egg for the shot: pin bornAt to "now" again right before the capture
                seed(pg,ageMs=0); pg.reload(); pg.wait_for_selector("text=Boba Buddies"); pg.wait_for_timeout(900)
            pg.screenshot(path=f"{OUT}/{dev}-3-{nm}.png"); c.close()
        # 4 mini-game mid-play
        c,pg=fresh(b,dev); tab(pg,"Play"); pg.get_by_text("Catch the Star").first.click(); pg.wait_for_timeout(1200)
        st=pg.get_by_text("Start",exact=False)
        if st.count(): st.first.click()
        pg.wait_for_timeout(3500); pg.screenshot(path=f"{OUT}/{dev}-4-game.png"); c.close()
        # 5 pals roster
        c,pg=fresh(b,dev); tab(pg,"Pals"); pg.wait_for_timeout(800)
        # web-only notice (no RevenueCat in a browser): scroll it out of view so the roster shows
        pg.evaluate("""() => { const n=[...document.querySelectorAll('div')].find(d=>d.childElementCount==0&&d.textContent.includes('Payments not set up yet'));
          let sc=n; while(sc && !(sc.scrollHeight>sc.clientHeight+5 && getComputedStyle(sc).overflowY!='visible')) sc=sc.parentElement;
          let box=n; for(let i=0;i<1;i++) box=box.parentElement; const r=box.getBoundingClientRect(); sc.scrollTop += r.bottom - sc.getBoundingClientRect().top + 4; }""")
        pg.wait_for_timeout(600); pg.screenshot(path=f"{OUT}/{dev}-5-pals.png", full_page=False); c.close()
        # 6 calm night room
        c,pg=fresh(b,dev,bg="night",pet="sora"); pg.wait_for_timeout(500); pg.screenshot(path=f"{OUT}/{dev}-6-calm.png"); c.close()
        print(dev,"done")
    b.close()
