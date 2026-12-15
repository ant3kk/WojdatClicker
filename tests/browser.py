"""Testy końcowe interfejsu. Opcjonalny argument wskazuje katalog z wersją HTML."""

from browser_base import run, OUT, ROOT
from pathlib import Path
import json
import sys
import os

errors = []
root = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT
browser_name = os.environ.get("WC_BROWSER", "chromium")


def new(width=1280, height=860, touch=False):
    a = browser.new_context(viewport={"width": width, "height": height}, has_touch=touch).new_page()
    a.set_default_timeout(15000)
    a.on("pageerror", lambda e: errors.append(str(e)))
    a.on("response", lambda r: errors.append((r.status, r.url[:128])) if r.status >= 400 else None)
    a.goto(url)
    a.evaluate("document.fonts.ready")
    return a


def shot(a, name):
    a.wait_for_timeout(200)
    if os.environ.get("WC_SHOTS") == "0" and "fail" not in name:
        return
    a.screenshot(path=OUT / (name + ".png"), full_page=False)


def state(a):
    return json.loads(a.evaluate("localStorage.getItem('wojdat.v2')"))


def inject(a, changes):
    a.evaluate(
        """changes=>{
        const s=Object.assign(WC.fresh(),changes);
        localStorage.setItem(WC.KEY,JSON.stringify(s));
    }""",
        changes,
    )
    a.reload()
    a.wait_for_selector("#cards .item")


def button(a, name, code=None):
    query = '[data-action="' + name + '"]'
    if code is not None:
        query += '[data-id="' + str(code) + '"]'
    a.locator(("dialog " if a.locator("dialog[open]").count() else "") + query).filter(
        visible=True
    ).first.click()


def go(a, name, code=None):
    query = '[data-go="' + name + '"]'
    if code is not None:
        query += '[data-id="' + str(code) + '"]'
    a.locator(("dialog " if a.locator("dialog[open]").count() else "") + query).filter(
        visible=True
    ).first.click()


def close(a):
    a.keyboard.press("Escape")
    a.locator("dialog").wait_for(state="hidden")


def keytest(a):
    a.focus("#hit")
    for key in ["Enter", "Space"]:
        for _ in range(24):
            a.keyboard.down(key)
        a.keyboard.up(key)
    assert a.inner_text("#cash") == "2", a.inner_text("#cash")
    # Trzymanie klawiszy może przekroczyć 1,2 s. Zaczynamy nową serię.
    a.wait_for_function("document.querySelector('#comboCount').textContent==='0 / 20'")
    a.click("#hit", click_count=20)
    assert "×2" in a.inner_text("#combo")
    coins = int(a.inner_text("#cash"))
    assert coins in (22, 24, 26)  # Dwa ostatnie kliki mogą być krytyczne.
    a.click("#claim")
    assert int(a.inner_text("#cash")) == coins + 25
    button(a, "buy", 0)
    assert a.get_attribute("#hero", "src").endswith("1.webp") or a.locator("#hero").evaluate(
        "el=>el.naturalWidth>0"
    )
    button(a, "buy", 1)
    assert state(a)["l"][:2] == [1, 1]
    a.reload()
    assert a.inner_text("#rate") != "+0"
    assert not errors, errors


def main():
    a = new()
    keytest(a)
    print("Zaliczone: klawiatura, monety, combo, nagroda, zapis", flush=True)
    inject(a, {"cash": 10**14, "clicks": 150, "earned": 10**14})
    for i in range(1, 17):
        button(a, "buy", 0)
        a.wait_for_function(
            '()=>document.querySelector("#hero").complete && document.querySelector("#hero").naturalWidth>0'
        )
        assert state(a)["l"][0] == i
        if i in (3, 8, 12, 16):
            shot(a, "forma" + str(i))
    assert "Dyplom" in a.locator(".buy").first.inner_text()
    button(a, "buy", 0)
    a.fill("#nickname", "Mistrz żuchwy")
    assert a.inner_text("#student") == "Mistrz żuchwy"
    shot(a, "diploma")
    if browser_name == "chromium":
        a.pdf(path=OUT / "diploma.pdf", print_background=True, prefer_css_page_size=True)
    close(a)
    for i in range(17):
        a.click("#phone")
        if i == 0:
            shot(a, "chat")
        button(a, "reply", 1 + i % 2)
        assert state(a)["replies"][i] == 1 + i % 2
        if i == 16:
            shot(a, "lastchat")
        close(a)
    go(a, "album")
    go(a, "form", 17)
    button(a, "wear")
    assert state(a)["skin"] == 17
    shot(a, "secret")
    a.reload()
    assert state(a)["skin"] == 17
    go(a, "album")
    shot(a, "album")
    go(a, "form", 8)
    shot(a, "form")
    button(a, "wear")
    assert state(a)["skin"] == 8
    for i in (1, 2, 3):
        go(a, "album")
        a.locator(".subnav button").nth(i).click()
        shot(a, "album" + str(i))
        close(a)
    a.click('[data-pack="10"]')
    button(a, "buy", 1)
    assert state(a)["l"][1] == 10
    a.click('[data-shop="1"]')
    for i in (3, 4, 5):
        button(a, "buy", i)
    a.click("#tripsLink")
    button(a, "equip", 5)
    assert state(a)["pet"] == 5
    shot(a, "pets")
    button(a, "send", 0)
    assert state(a)["trip"]["id"] == 0
    close(a)
    s = state(a)
    s["trip"]["end"] = s["time"] - 10
    inject(a, s)
    a.click("#petButton")
    button(a, "collect")
    assert len(state(a)["stickers"]) == 1 and not state(a)["trip"]
    shot(a, "collect")
    close(a)
    a.click('[data-shop="2"]')
    a.click('[data-pack="250"]')
    for i in (6, 7, 8):
        button(a, "buy", i)
    shot(a, "shop")
    go(a, "prestige")
    shot(a, "prestige")
    go(a, "confirm-prestige")
    button(a, "prestige")
    assert state(a)["stars"] == 55 and state(a)["cash"] == 0
    go(a, "prestige")
    for i in range(6):
        button(a, "talent", i)
    assert state(a)["talents"] == [1] * 6
    close(a)
    go(a, "missions")
    shot(a, "missions")
    a.locator('dialog [data-action="claim"]').click()
    close(a)
    go(a, "stats")
    shot(a, "stats")
    close(a)
    go(a, "settings")
    a.click('[data-setting="motion"]')
    a.click('[data-setting="music"]')
    a.click('[data-setting="contrast"]')
    shot(a, "settings")
    assert state(a)["settings"]["music"]
    with a.expect_download() as downloaded:
        button(a, "export")
    buf = Path(downloaded.value.path()).read_bytes()
    assert json.loads(buf)["stars"] == 55
    go(a, "wipe")
    button(a, "wipe")
    assert state(a)["stars"] == 0
    go(a, "settings")
    a.set_input_files(
        "#file", {"name": "bad.json", "mimeType": "application/json", "buffer": b"{}"}
    )
    assert state(a)["stars"] == 0
    a.set_input_files("#file", {"name": "ok.json", "mimeType": "application/json", "buffer": buf})
    button(a, "apply")
    assert state(a)["stars"] == 55
    go(a, "settings")
    button(a, "undo-save")
    button(a, "apply")
    assert state(a)["stars"] == 0
    assert not errors, errors
    print("Zaliczone: 16 przemian, album, wyprawa, prestiż, talenty, import i eksport", flush=True)
    a.close()


def watch_train(a):
    # Czytamy komunikaty pokazu, tak jak robi to gracz. Nie zaglądamy do generatora.
    a.evaluate("""()=>{
        window.wcSeq=[];
        window.wcListener=new MutationObserver(()=>{
          const cue=document.querySelector('#moodCue')?.textContent;
          if(cue?.startsWith((window.wcSeq.length+1)+' · ')){
            window.wcSeq.push(cue.includes('Gniewek')?1:0);
          }
        });
        window.wcListener.observe(document.querySelector('#page'),{childList:true,subtree:true});
    }""")


def beta():
    a = new(1280, 890, True)
    a.set_default_timeout(12000)
    assert a.locator("#cards .item").count() == 5
    assert a.locator(".buy").nth(3).inner_text().startswith("Ksawery")
    assert not a.is_visible("#ksSwitch")
    inject(a, dict(cash=140000, clicks=67, earned=140000))
    button(a, "buy", 9)
    assert state(a)["l"][9] == 1
    assert a.is_visible("#ksSwitch") and a.inner_text("#rate") == "+6"
    a.wait_for_function("document.querySelector('#ksLabel').textContent!=='0/30'")
    a.keyboard.press("k")
    assert state(a)["ks"]["mode"] == 1
    assert a.inner_text("#rate") == "+0"
    before = state(a)
    a.tap("#hit")
    a.keyboard.press("k")
    after = state(a)
    assert after["ks"]["copied"] == 1 and after["clicks"] == before["clicks"] + 1
    a.tap("#ksSwitch")
    go(a, "item", 9)
    assert "Południowski Śpioszek" in a.inner_text("#page")
    assert "Południowski Gniewek" in a.inner_text("#page")
    shot(a, "ks-wide")
    button(a, "mood", 0)
    assert state(a)["ks"]["mode"] == 0
    go(a, "meme", 101)
    a.wait_for_selector('[data-meme="download"]:enabled')
    assert "Południowski Śpioszek" in a.inner_text("#page")
    shot(a, "ks-mem")
    close(a)
    a.click("#phone")
    button(a, "reply", 1)
    assert "Ksawery" in a.inner_text("#page")
    close(a)
    a.keyboard.press("k")
    a.click("#phone")
    assert "Ktoś odwołuje" in a.inner_text("#page")
    close(a)
    go(a, "arcade")
    go(a, "duel")
    button(a, "duel", 0)
    a.click('[data-swap="1"]')
    assert "Ksawery" in a.inner_text("#duelRoot")
    close(a)
    inject(a, dict(resets=1, stars=3, cash=10**11, earned=10**11))
    for _ in range(8):
        button(a, "buy", 0)
    assert state(a)["term"]["won"] == 7
    go(a, "prestige")
    go(a, "trials")
    shot(a, "motywy")
    for n in [1, 2, 3, 0]:
        button(a, "theme", n)
        assert state(a)["theme"] == n
        close(a)
        a.reload()
        assert a.get_attribute("body", "data-theme") == str(n)
        if n:
            shot(a, "motyw" + str(n))
        go(a, "settings")
        go(a, "trials")
    a.close()
    print(
        "Zaliczone: nastroje, kopiowanie, czat, memy, Ksawery w pojedynku i trzy próby ekipy",
        flush=True,
    )


def project():
    a = new(1280, 920, True)
    go(a, "missions")
    go(a, "project")
    assert a.locator(".chapter-project").count() == 6
    assert a.locator(".chapter-project.complete").count() == 0
    shot(a, "project")
    close(a)
    a.evaluate("""()=>{
        const s=WC.fresh();
        s.aura.uses=[0,1,1,0,1];
        s.guest.visits=1;
        s.guest.left=300;
        s.ks.copied=10;
        s.records=WC.games.map(g=>g.goal);
        localStorage.setItem(WC.KEY,JSON.stringify(s));
    }""")
    a.reload()
    go(a, "school")
    go(a, "project")
    assert a.locator(".chapter-project.complete").count() == 5
    go(a, "studio")
    a.click('[data-mix="save"]')
    close(a)
    go(a, "school")
    go(a, "project")
    assert a.locator(".chapter-project.complete").count() == 6
    assert a.is_visible(".finale")
    shot(a, "finale")
    button(a, "wear", 21)
    assert state(a)["skin"] == 21
    a.reload()
    assert a.get_attribute("#hero", "alt") == "Wojdat.dev"
    shot(a, "dev")
    go(a, "album")
    go(a, "form", 21)
    go(a, "meme", 21)
    a.wait_for_selector('[data-meme="download"]:enabled')
    assert "Wojdat.dev" in a.inner_text("#page")
    close(a)
    a.set_viewport_size(dict(width=320, height=660))
    go(a, "school")
    go(a, "project")
    assert a.evaluate(
        "document.querySelector('#page').scrollWidth<=document.querySelector('#page').clientWidth+1"
    )
    shot(a, "project-small")
    a.close()
    print("Zaliczone: Projekt klasy, finał, strój Wojdat.dev i mem", flush=True)


def hints():
    a = new(320, 680, True)
    go(a, "arcade")
    go(a, "rules", 6)
    a.evaluate("WC.roundSeed=()=>263")
    button(a, "start", 6)
    a.tap('[data-arc="hint"]')
    assert a.is_disabled('[data-arc="hint"]')
    assert "250 pkt" in a.inner_text("#walkValue")
    shot(a, "hint-night")
    a.tap(".streets .suggested")
    assert not a.is_disabled('[data-arc="hint"]')
    assert "250 pkt" in a.inner_text("#walkValue")
    close(a)
    assert state(a)["games"] == 0
    go(a, "arcade")
    go(a, "rules", 5)
    quiz = a.evaluate("()=>WC.codeQuiz(WC.seeded(263))")
    button(a, "start", 5)
    for i, q in enumerate(quiz):
        a.locator(".choice").nth((q["correct"] + 1) % 3).tap()
        assert "100 pkt" in a.inner_text(".code-hint")
        a.locator(".choice").nth((q["correct"] + (2 if i % 2 else 0)) % 3).tap()
        assert q["explanation"] in a.inner_text(".code-hint")
        a.tap('[data-arc="next"]')
    a.wait_for_selector(".record")
    assert state(a)["records"][5] == 300
    assert state(a)["games"] == 1
    a.close()
    print("Zaliczone: kary, podpowiedzi i przerwanie trasy", flush=True)


def studio():
    import wave

    a = new(1280, 900, True)
    go(a, "item", 2)
    go(a, "studio")
    assert a.locator(".beat").count() == 64
    shot(a, "studio")
    a.click('[data-mix="clear"]')
    assert a.locator('[data-mix="listen"]').is_disabled()
    assert a.locator('[data-mix="save"]').is_disabled()
    a.select_option("#frets", "7")
    a.click('.beat[data-string="0"][data-step="0"]')
    a.keyboard.press("ArrowUp")
    a.keyboard.press("ArrowRight")
    a.keyboard.press("Space")
    assert a.locator(".beat[aria-pressed=true]").count() == 2
    a.tap('[data-mix="undo"]')
    assert a.locator(".beat[aria-pressed=true]").count() == 1
    a.tap('[data-mix="p2"]')
    a.uncheck("#drums")
    a.locator("#tempo").focus()
    a.keyboard.press("ArrowRight")
    assert a.inner_text("#tempoText") == "141 BPM"
    a.click('[data-mix="listen"]')
    a.wait_for_selector(".beat.playhead")
    a.click('[data-mix="listen"]')
    assert not a.locator(".beat.playhead").count()
    with a.expect_download() as downloaded:
        a.click('[data-mix="wav"]')
    output = OUT / "antek.wav"
    downloaded.value.save_as(output)
    with wave.open(str(output), "rb") as f:
        assert (f.getframerate(), f.getsampwidth(), f.getnchannels()) == (44100, 2, 1)
        assert f.getnframes() == round(44100 * 8 * 60 / 141)
        assert any(f.readframes(f.getnframes()))
    a.check("#bgMusic")
    a.tap('[data-mix="save"]')
    s = state(a)
    assert (
        s["riff"]["saved"]
        and s["riff"]["use"]
        and not s["riff"]["drums"]
        and s["settings"]["music"]
    )
    close(a)
    a.tap("#hit")
    a.reload()
    a.set_viewport_size(dict(width=320, height=660))
    go(a, "settings")
    go(a, "studio")
    assert not a.is_checked("#drums") and a.is_checked("#bgMusic")
    assert a.inner_text("#tempoText") == "141 BPM"
    assert a.evaluate(
        "document.querySelector('#page').scrollWidth<=document.querySelector('#page').clientWidth+1"
    )
    shot(a, "studio320")
    a.uncheck("#bgMusic")
    a.click('[data-mix="save"]')
    assert not state(a)["riff"]["use"]
    close(a)
    a.close()
    print("Zaliczone: edytor basu, klawiatura, odsłuch, WAV, podkład i odświeżenie", flush=True)


def riffs():
    a = new(320, 676, True)
    go(a, "item", 2)
    go(a, "studio")
    a.tap(".riff-exchange summary")
    default_code = a.input_value("#riffOut")
    a.tap('[data-mix="clear"]')
    assert a.is_disabled('[data-mix="code"]')
    a.tap('[data-mix="p3"]')
    a.uncheck("#drums")
    a.tap('[data-mix="code"]')
    code = a.input_value("#riffOut")
    assert code.startswith("B1-124B-")
    a.tap('[data-mix="link"]')
    link = a.input_value("#riffOut")
    assert link.endswith("#riff=" + code)
    assert a.evaluate(
        "document.getElementById('page').scrollWidth<=document.getElementById('page').clientWidth+1"
    )
    shot(a, "share-riff")
    a.fill("#riffIn", code + "oops")
    a.press("#riffIn", "Enter")
    assert a.inner_text("#tempoText") == "124 BPM" and not state(a)["riff"]["saved"]
    a.fill("#riffIn", default_code)
    a.press("#riffIn", "Enter")
    assert a.inner_text("#tempoText") == "112 BPM" and a.is_checked("#drums")
    a.click('[data-mix="undo"]')
    assert a.inner_text("#tempoText") == "124 BPM" and not a.is_checked("#drums")
    a.close()
    b = browser.new_page(viewport=dict(width=390, height=800))
    b.on("pageerror", lambda e: errors.append(str(e)))
    b.goto(link)
    assert b.inner_text("#bassHeading") == "Riff od ekipy"
    assert not state(b)["riff"]["saved"] and not b.is_checked("#bgMusic")
    assert b.inner_text("#tempoText") == "124 BPM"
    b.click('[data-mix="save"]')
    assert state(b)["riff"]["bpm"] == 124
    b.click('[data-mix="p2"]')
    b.evaluate("code => {location.hash='riff='+code}", default_code)
    b.wait_for_selector("#riffIn")
    assert b.input_value("#riffIn") == default_code
    assert b.inner_text("#tempoText") == "140 BPM"
    b.click('[data-mix="import"]')
    assert b.inner_text("#tempoText") == "112 BPM"
    close(b)
    assert state(b)["riff"]["bpm"] == 124
    b.reload()
    assert not b.locator("dialog[open]").count()
    go(b, "item", 2)
    go(b, "studio")
    assert b.inner_text("#tempoText") == "124 BPM"
    b.close()
    print(
        "Zaliczone: kod basu, wymiana między graczami, cofnięcie i zachowanie własnego riffu",
        flush=True,
    )


def zst():
    a = new(390, 844, True)
    assert a.locator(".buy").nth(2).inner_text().startswith("Antek")
    assert a.locator(".buy").nth(4).inner_text().startswith("Szymon")
    a.tap("#classLink")
    assert "ZST" in a.inner_text("#modalTitle") and a.locator(".roll-person").count() == 5
    shot(a, "zst")
    go(a, "visit")
    assert "113" in a.inner_text("#page")
    close(a)
    a.evaluate("for(let i=0;i<112;i++)document.querySelector('#hit').click()")
    assert not a.is_visible("#guest")
    a.tap("#hit")
    assert a.is_visible("#guest")
    a.reload()
    a.keyboard.press("w")
    assert "Projekt z pierwszej" in a.inner_text("#page")
    shot(a, "wojtyla")
    button(a, "visit", 1)
    assert state(a)["guest"]["boost"] == 33
    a.tap("#hit")
    a.tap("#guest")
    assert "32 / 33" in a.inner_text("#page")
    close(a)
    inject(a, dict(cash=10**9, earned=10**9, guest=dict(left=0, visits=3, boost=0)))
    a.tap("#guest")
    before = state(a)["cash"]
    button(a, "visit", 0)
    assert state(a)["cash"] > before and state(a)["guest"]["visits"] == 4
    a.set_viewport_size(dict(width=320, height=660))
    go(a, "item", 10)
    button(a, "one", 10)
    assert state(a)["l"][10] == 1
    assert a.evaluate(
        "document.querySelector('#page').scrollWidth<=document.querySelector('#page').clientWidth+1"
    )
    shot(a, "szynek")
    close(a)
    go(a, "item", 2)
    go(a, "rules", 5)
    button(a, "start", 5)
    a.tap(".choice")
    shot(a, "quiz-mobile")
    close(a)
    assert state(a)["games"] == 0
    a.close()
    print("Zaliczone: piątka z ZST, oba prezenty Wojtyły i przerwanie Kodu Antka", flush=True)


def arcade():
    a = new()
    go(a, "arcade")
    shot(a, "arcade")
    for i in range(7):
        go(a, "rules", i)
        if i == 4:
            watch_train(a)
        if i == 6:
            maps = a.evaluate(
                "()=>{WC.roundSeed=()=>263;return WC.nightMaps(WC.seeded(263)).map(m=>({start:m.start,route:WC.nightPath(m)}))}"
            )
        if i == 5:
            quiz = a.evaluate("()=>{WC.roundSeed=()=>67; return WC.codeQuiz(WC.seeded(67));}")
        button(a, "start", i)
        shot(a, "game" + str(i))
        if i == 0:
            a.click('[data-arc="pause"]')
            a.click('[data-arc="pause"]')
            for _ in range(5):
                a.wait_for_function("""()=>{
                  const q=document.querySelector('.needle'), z=document.querySelector('.zone');
                  if(!q||!z||document.querySelector('.waiting'))return false;
                  const t=parseFloat(z.style.left)+14;
                  if(Math.abs(parseFloat(q.style.left)-t)<3){document.querySelector('[data-arc=stop]').click();return true;}
                  return false;
                }""")
        if i == 1:
            assert a.locator(".memory.peek button.flipped").count() == 12
            a.click('[data-arc="hide"]')
            pairs = a.evaluate("""()=>{const imgs=[...document.querySelectorAll('.memory img')].map(img=>img.src);
              return [...new Set(imgs)].map(src=>[imgs.indexOf(src),imgs.lastIndexOf(src)])}""")
            assert len(pairs) == 6
            for p in pairs:
                for x in p:
                    a.locator(".memory button").nth(x).click()
        if i == 2:
            a.click('[data-arc="pause"]')
            a.click('[data-arc="pause"]')
            a.evaluate("""()=>{
              const choose=()=>{
                const drop=document.querySelector('.drop');
                if(!drop)return;
                const lane=Math.floor(parseFloat(drop.style.left)*3/100);
                const clock=drop.querySelector('use').getAttribute('href')==='#i-clock';
                const key=String((clock?(lane+1)%3:lane)+1);
                document.dispatchEvent(new KeyboardEvent('keydown',{key}));
                requestAnimationFrame(choose);
              };choose();
            }""")
        if i == 3:
            board = a.locator(".tile").evaluate_all("tt=>tt.map(t=>t.classList.contains('lit'))")
            a.evaluate("""()=>{
              const tiles=[...document.querySelectorAll('.tile')];
              const mask=tiles.reduce((v,t,i)=>v | (t.classList.contains('lit')?1<<i:0),0);
              for(let j=1;j<=65535;j++){
                let v=mask,sol=[];
                for(let k=0;k<16;k++)if(j&(1<<k)){v^=WC.masks[k];sol.push(k);}
                if(v===65535&&sol.length<=5){sol.forEach(n=>tiles[n].click());return;}
              }
            }""")
        if i == 4:
            for n in range(5):
                a.wait_for_selector(".sleep-btn:enabled", timeout=20000)
                seq = a.evaluate("()=>window.wcSeq.splice(0)")
                assert len(seq) == 3 + n, seq
                if n == 0:
                    shot(a, "express")
                for j, mood in enumerate(seq):
                    if j % 2:
                        a.keyboard.press("a" if mood == 0 else "l")
                    else:
                        a.click(".sleep-btn" if mood == 0 else ".rage-btn")
            a.evaluate("window.wcListener.disconnect()")
        if i == 5:
            for index, q in enumerate(quiz):
                assert a.locator(".terminal code").text_content() == q["source"]
                if index % 2:
                    a.keyboard.press(str(q["correct"] + 1))
                else:
                    a.locator(".choice").nth(q["correct"]).click()
                assert q["explanation"] in a.inner_text(".code-hint")
                a.click('[data-arc="next"]')
        if i == 6:
            for n, m in enumerate(maps):
                prev = m["start"]
                for j, cell in enumerate(m["route"]):
                    if j % 2 == 0:
                        a.locator(".streets button").nth(cell).click()
                    else:
                        a.keyboard.press(
                            {-5: "ArrowUp", 5: "ArrowDown", -1: "a", 1: "d"}[cell - prev]
                        )
                    prev = cell
                assert "300 pkt" in a.inner_text("#walkTip")
                a.click('[data-arc="next"]')
        a.wait_for_selector(".record", timeout=90000)
        assert state(a)["records"][i] == [500, 1200, 580, 1200, 1000, 1200, 900][i], state(a)
        assert state(a)["games"] == i + 1
        shot(a, "result" + str(i))
        if i == 3:
            go(a, "share")
            code = a.input_value("#shareCode")
            url2 = a.input_value("#shareLink")
            assert url2.endswith("#wyzwanie=" + code)
            shot(a, "share")
            go(a, "result")
            guest = new(320, 730, True)
            guest.goto(url2)
            guest.wait_for_selector('[data-action="accept"]')
            assert state(guest)["games"] == 0
            button(guest, "accept")

            def read():
                return guest.locator(".tile").evaluate_all(
                    "tt=>tt.map(t=>t.classList.contains('lit'))"
                )

            assert read() == board
            for _ in range(5):
                guest.click('[data-arc="hint"]')
                guest.click(".tile.hinted")
            guest.wait_for_selector('[data-action="retry"]')
            assert "Wygrywa znajomy" in guest.inner_text("#page")
            shot(guest, "rival")
            button(guest, "retry")
            assert read() == board
            close(guest)
            go(guest, "arcade")
            go(guest, "join")
            guest.fill("#challengeCode", "W2-NIEPRAWIDLOWY")
            guest.press("#challengeCode", "Enter")
            assert guest.is_visible("#feedback")
            guest.fill("#challengeCode", code.lower())
            button(guest, "join")
            shot(guest, "invite")
            button(guest, "accept")
            assert read() == board
            guest.close()
            print("Zaliczone: kod i link, druga przeglądarka, układ, wynik i rewanż", flush=True)
        go(a, "arcade")
        print("Zaliczona minigra", i + 1, flush=True)
    close(a)
    go(a, "album")
    a.locator(".subnav button").nth(3).click()
    shot(a, "postcards")
    go(a, "postcard", 4)
    close(a)
    a.close()


def memes():
    a = new()
    go(a, "album")
    go(a, "meme")

    def export(name):
        with a.expect_download() as downloaded:
            a.click('[data-meme="download"]')
        dest = OUT / (name + ".png")
        downloaded.value.save_as(dest)
        header = dest.read_bytes()[:24]
        assert header[:8] == b"\x89PNG\r\n\x1a\n"
        assert int.from_bytes(header[16:20], "big") == int.from_bytes(header[20:24], "big") == 960

    export("mem")
    shot(a, "editor")
    a.set_viewport_size({"width": 320, "height": 710})
    a.click('[data-meme="shuffle"]')
    a.click('[data-meme="style"]')
    inputs = a.locator("#memeStudio input")
    inputs.first.fill("Łódź i żółty dzwonek")
    inputs.last.fill("Lekcja trwała tylko 67 lat")
    a.press("#memeStudio input:first-of-type >> nth=0", "Space")
    assert a.inner_text("#cash") == "0"
    assert a.get_attribute("canvas[role=img]", "aria-label").find("Łódź") >= 0
    assert a.evaluate(
        "document.querySelector('#page').scrollWidth<=document.querySelector('#page').clientWidth+1"
    )
    export("mem-pixel")
    shot(a, "editor320")
    close(a)
    assert "dzwonek" not in a.evaluate("localStorage.getItem(WC.KEY)")
    print("Zaliczone: edytor, własny tekst, dwa style, wymiary PNG", flush=True)
    a.close()


def powers():
    a = new()
    a.evaluate('for(let i=0;i<67;i++)document.querySelector("#hit").click()')
    assert a.inner_text("#auraText") == "Użyj mocy"
    a.click("#aura")
    shot(a, "aura")
    button(a, "cast", 0)
    assert state(a)["aura"]["uses"] == [1, 0, 0, 0, 0]
    assert "×3" in a.inner_text("#auraText")
    for i in [1, 2, 3, 4]:
        inject(
            a,
            dict(
                clicks=67,
                cash=100,
                l=[0, 5, 5, 0, 0, 0, 0, 0, 0, 2, 2],
                ks=dict(mode=0, copies=0, partial=0, copied=0, switches=0, best=2),
                aura=dict(charge=67, hits=0, until=0, uses=[1, 0, 0]),
            ),
        )
        a.keyboard.press(str(i + 1))
        assert state(a)["aura"]["uses"][i] == 1
        if i == 1:
            assert state(a)["cash"] > 500
        if i == 2:
            assert state(a)["aura"]["hits"] == 21
        if i == 4:
            assert a.inner_text("#combo") == "Combo ×2,4"
        if i == 3:
            assert state(a)["ks"]["mode"] == 1 and state(a)["ks"]["copies"] == 67
    a.close()
    print("Zaliczone: 67 klików i pięć mocy ekipy", flush=True)


def mobile():
    a = new(390, 844, True)
    a.tap("#hit")
    assert a.inner_text("#cash") == "1"
    inject(
        a,
        dict(
            cash=10**14,
            earned=10**14,
            best=15,
            l=[15, 50, 45, 38, 27, 42, 18, 14, 9],
            pet=4,
            petMask=7,
            clicks=1234,
        ),
    )
    pages = ["album", "missions", "settings", "stats", "help", "prestige", "arcade", "trip"]
    for w in [390, 320, 768, 901, 1152]:
        a.set_viewport_size({"width": w, "height": 750})
        for i in [2, 1, 0]:
            a.click('[data-shop="%d"]' % i)
            a.evaluate("scrollTo(0,0)")
            assert a.evaluate("document.body.scrollWidth <= innerWidth")
            if w <= 390:
                shot(a, "phone%d-%d" % (w, i))
        for page in pages:
            go(a, page)
            assert a.evaluate(
                """()=>document.querySelector('#page').scrollWidth<=document.querySelector('#page').clientWidth+1"""
            ), (page, w)
            if w == 320:
                shot(a, "phone" + page)
            close(a)
    a.close()
    print("Zaliczone: dotyk i okna przy 5 szerokościach", flush=True)


def competition():
    a = new(390, 830, True)
    go(a, "arcade")
    go(a, "duel")
    button(a, "duel", 0)
    shot(a, "duel")
    a.tap('[data-swap="0"]')
    for i in range(3):
        a.keyboard.press("a")
        a.keyboard.press("l")
        a.wait_for_selector(".duel.wait")
        if i == 0:
            a.wait_for_selector(".duel.go")
            shot(a, "signal")
            a.keyboard.press("a")
        else:
            a.keyboard.press("l")
        if i < 2:
            a.click("[data-next]")
    a.wait_for_selector(".duel.end")
    assert state(a)["duels"] == 1
    close(a)
    go(a, "arcade")
    go(a, "duel")
    button(a, "duel", 1)
    for i in range(3):
        a.tap('[data-side="0"]')
        a.wait_for_function("""()=>{
          if(!document.querySelector('.duel.go'))return false;
          document.querySelector('[data-side="0"]').click();return true;
        }""")
        if i < 2:
            a.click("[data-next]")
    a.wait_for_selector(".duel.end")
    assert state(a)["soloWins"] == 1
    assert state(a)["cash"] > 0
    close(a)
    a.evaluate("window.scrollTo(0,document.body.scrollHeight)")
    a.wait_for_selector("#pocket")
    before = int(a.inner_text("#cash"))
    a.tap("#pocketHit")
    assert int(a.inner_text("#cash")) == before + 1
    shot(a, "pocket")
    a.tap('[data-action="top"]')
    a.wait_for_selector("#pocket", state="hidden")
    a.close()
    print("Zaliczone: czat, stroje, pojedynek, pasek dotykowy", flush=True)


def storage():
    a = new()
    a.evaluate("""()=>{
      localStorage.clear();
      localStorage.setItem('wojdat.v1',JSON.stringify({l:[4,3,2,1,0,0,0,0,0],time:Date.now()-40000,mission:3,sound:false,cash:50,clicks:150}));
    }""")
    a.reload()
    assert state(a)["veteran"] == 4 and state(a)["cash"] > 50
    assert "Ekipa" in a.inner_text("#modalTitle")
    close(a)
    b = a.context.new_page()
    b.goto(url)
    a.wait_for_selector('dialog [data-action="reload"]')
    assert not errors, errors
    b.close()
    a.close()
    a = browser.new_page()
    a.add_init_script(
        "Object.defineProperty(window,'localStorage',{get:()=>{throw new Error('Zapis wyłączony')}})"
    )
    a.goto(url)
    a.click("#hit")
    assert a.inner_text("#cash") == "1" and a.locator("#storageWarning").is_visible()
    a.close()
    print("Zaliczone: stary zapis, zarobki offline, konflikt kart, brak pamięci", flush=True)


if __name__ == "__main__":
    with run(root, browser_name) as (browser, url):
        if not (root / "index.html").exists():
            url += "Wojdat-Clicker-Beta-1.0.html"
        try:
            if os.environ.get("WC_SHORT") != "1":
                main()
            if os.environ.get("WC_SHORT") != "1":
                mobile()
            beta()
            zst()
            studio()
            riffs()
            project()
            hints()
            memes()
            powers()
            competition()
            storage()
            arcade()
            assert not errors, errors
            print("OK", browser_name)
        except Exception:
            print("Błędy przeglądarki:", errors)
            for ctx in browser.contexts:
                for page in ctx.pages:
                    shot(page, "failure")
            raise
