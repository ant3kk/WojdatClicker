from browser_base import run, OUT

with run() as (browser, url):
    a = browser.new_page(viewport={"width": 1440, "height": 920})
    a.on("pageerror", lambda e: print("ERROR", e))
    a.on("console", lambda m: print(m.type, m.text) if m.type in ("warning", "error") else None)
    a.goto(url)
    a.evaluate("document.fonts.ready")
    for w, h in [
        (1440, 920),
        (1366, 768),
        (1024, 768),
        (901, 900),
        (768, 1024),
        (412, 900),
        (390, 844),
        (360, 740),
        (320, 580),
    ]:
        a.set_viewport_size({"width": w, "height": h})
        a.wait_for_timeout(160)
        print(
            w,
            a.evaluate(
                "[document.body.scrollWidth,document.body.scrollHeight,...['.scene','.item','.shop','.mission'].map(x=>{let b=document.querySelector(x).getBoundingClientRect();return [Math.round(b.width),Math.round(b.height)]})]"
            ),
        )
        a.screenshot(path=OUT / f"view{w}.png", full_page=True)
    a.set_viewport_size({"width": 1440, "height": 920})
    a.locator("#hit").click(click_count=16)
    a.locator(".buy").first.click()
    a.wait_for_timeout(250)
    a.screenshot(path=OUT / "upgrade.png")
    # Przykładowa rozgrywka do instrukcji. Bez zmieniania zapisów użytkownika.
    a.evaluate("""()=>{
      const s=Object.assign(WC.fresh(),{
        l:[3,7,5,4,2,0,3,2,1,3,3],ks:{mode:0,copies:19,partial:0,copied:13,switches:2,best:3},best:3,cash:12890,earned:32000,pet:3,petMask:3,
        guest:{left:222,visits:1,boost:0},buys:31,clicks:175,mission:8,combos:3,bells:2,games:1,records:[300,0,0,0,0,0,0]
      });
      s.aura.charge=67;
      s.replies[0]=1;s.replies[1]=2;
      s.daily=WC.makeDay(s,Date.now());
      localStorage.setItem(WC.KEY,JSON.stringify(s));
    }""")
    a.set_viewport_size({"width": 1280, "height": 902})
    a.reload()
    a.evaluate("document.fonts.ready")
    a.locator("#hit").click(click_count=20)
    a.wait_for_timeout(1450)
    a.screenshot(path=OUT / "gameplay.png")
    a.set_viewport_size({"width": 390, "height": 844})
    a.wait_for_timeout(470)
    a.screenshot(path=OUT / "phone-main.png")
    a.click("#ksSwitch")
    a.wait_for_timeout(240)
    a.screenshot(path=OUT / "ks-on.png")
    a.click('[data-go="item"][data-id="9"]')
    a.wait_for_timeout(290)
    a.screenshot(path=OUT / "ks-info.png")
    a.keyboard.press("Escape")
    a.click("#phone")
    a.locator('[data-action="reply"]').first.click()
    a.wait_for_timeout(280)
    a.screenshot(path=OUT / "phone-chat.png")
    a.keyboard.press("Escape")
    a.locator('header [data-go="arcade"]').click()
    a.click('[data-go="duel"]')
    a.click('[data-action="duel"][data-id="0"]')
    a.wait_for_timeout(250)
    a.screenshot(path=OUT / "phone-game.png")
