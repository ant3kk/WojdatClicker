"""Test w podkatalogu takim jak na GitHub Pages oraz w jednym HTML bez sieci."""

from browser_base import run, OUT, ROOT
from pathlib import Path
import os
import tempfile
import shutil
import sys
import zipfile


def install(b, url):
    ctx = b.new_context()
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on(
        "response",
        lambda r: errors.append(str(r.status) + " " + str(r.url)) if r.status >= 400 else None,
    )
    page.set_default_timeout(30000)
    page.goto(url)
    assert page.inner_text("#cash") == "0"
    page.click("#hit")
    initial = page.evaluate(
        'performance.getEntriesByType("resource").reduce((n,r)=>n+r.transferSize,0)'
    )
    print("Pierwsze wczytanie zasobów", initial, "B", flush=True)
    page.click('[data-go="settings"]')
    page.click("#offlineSwitch")
    page.wait_for_function(
        'document.querySelector("#offlineSwitch").textContent.includes("Wyłącz")'
    )
    page.wait_for_function("navigator.serviceWorker.controller!==null")
    n = page.evaluate(
        """async()=>{const a=await caches.keys();return (await (await caches.open(a[0])).keys()).length}"""
    )
    print("Zasoby w pamięci offline:", n, flush=True)
    assert n > 45
    ctx.set_offline(True)
    page.reload()
    page.wait_for_selector("#hit")
    assert page.inner_text("#cash") == "1"
    page.click("#hit", click_count=15)
    page.click(".buy")
    page.wait_for_function("document.querySelector('#hero').naturalWidth>0")
    assert page.inner_text("#formLabel") == "Forma 1/16"
    page.goto(url + "index.html?wersja=offline")
    page.click('[data-go="help"]')
    page.wait_for_function("document.querySelector('.cover').naturalWidth>0")
    page.keyboard.press("Escape")
    page.click('[data-go="arcade"]')
    assert page.locator(".game-card").count() == 7
    page.keyboard.press("Escape")
    ctx.set_offline(False)
    page.click('[data-go="settings"]')
    page.click("#offlineSwitch")
    page.wait_for_function(
        'document.querySelector("#offlineSwitch").textContent.includes("Pobierz")'
    )
    assert page.evaluate("caches.keys()") == []
    assert page.inner_text("#formLabel") == "Forma 1/16"
    assert not errors, errors
    ctx.close()


def standalone(b, html):
    context = b.new_context(offline=True)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "request",
        lambda r: errors.append(r.url[:100]) if r.url.startswith(("http", "file:")) else None,
    )
    page.set_content(html.read_text(encoding="utf-8"))
    page.wait_for_selector(".buy", timeout=15000)
    page.click("#hit", click_count=16)
    page.click(".buy")
    page.wait_for_function("document.querySelector('#hero').naturalWidth>0")
    assert page.inner_text("#formLabel") == "Forma 1/16"
    page.click('[data-go="settings"]')
    assert not page.locator("#offlineSwitch").count()
    page.keyboard.press("Escape")
    page.click('[data-go="help"]')
    assert page.locator(".cover").evaluate("e=>e.naturalWidth>0")
    assert not errors, errors
    print("Jeden plik HTML bez połączenia i zablokowany zapis lokalny: OK", flush=True)
    context.close()


def file_mode(browser, path):
    # Bez serwera. Jedynym żądaniem jest sam otwarty dokument.
    context = browser.new_context(
        offline=True, has_touch=True, viewport=dict(width=390, height=844)
    )
    page = context.new_page()
    page.set_default_timeout(20000)
    url = path.resolve().as_uri()
    requests = []
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "request",
        lambda r: requests.append(r.url[:120])
        if r.url != url and r.url.startswith(("http", "file:"))
        else None,
    )
    page.goto(url)
    assert page.locator("#cards .item").count() == 5
    page.evaluate("""()=>{
      const s=WC.fresh();
      s.cash=1000;s.earned=1000;
      localStorage.setItem(WC.KEY,JSON.stringify(s));
    }""")
    page.reload()
    page.tap('.buy[data-id="9"]')
    page.tap("#ksSwitch")
    # Przy wolnym procesorze Śpioszek zdąży już zdobyć pierwszą kopię.
    # Wtedy przycisk pokazuje liczbę kopii zamiast samej nazwy nastroju.
    assert page.locator("#ksSwitch.rage").is_visible()
    page.tap('[data-go="item"][data-id="9"]')
    page.tap('[data-go="meme"]')
    page.wait_for_selector('[data-meme="download"]:enabled')
    with page.expect_download() as downloaded:
        page.tap('[data-meme="download"]')
    dest = OUT / "offline-ks.png"
    downloaded.value.save_as(dest)
    assert dest.read_bytes()[:8] == b"\x89PNG\r\n\x1a\n"
    page.keyboard.press("Escape")
    page.tap("#classLink")
    page.tap('[data-go="studio"]')
    page.click('[data-mix="save"]')
    page.keyboard.press("Escape")
    page.reload()
    assert page.locator("#ksSwitch.rage").is_visible()
    assert page.evaluate("JSON.parse(localStorage.getItem(WC.KEY)).ks.mode") == 1
    assert page.evaluate("JSON.parse(localStorage.getItem(WC.KEY)).riff.saved")
    assert not errors, errors
    assert not requests, requests
    context.close()
    print("Start z dysku bez sieci, zapis Kserka i basu oraz eksport mema działają.", flush=True)


if __name__ == "__main__":
    release = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "dist"
    with tempfile.TemporaryDirectory() as temp:
        dest = Path(temp) / "Wojdat"
        dest.mkdir()
        package = release / "Wojdat-Clicker-Beta-1.0.zip"
        if package.exists():
            with zipfile.ZipFile(package) as archive:
                archive.extractall(dest)
        else:
            for name in ["index.html", "precache.js", "style.css", "manifest.webmanifest", "sw.js"]:
                shutil.copy(ROOT / name, dest / name)
            for name in ["assets", "src"]:
                shutil.copytree(ROOT / name, dest / name)
        html = release / "Wojdat-Clicker-Beta-1.0.html"
        file_browser = os.environ.get("WC_FILE_BROWSER", "chromium")
        with run(temp) as (browser, url):
            install(browser, url + "Wojdat/")
            standalone(browser, html)
            if file_browser == "chromium":
                file_mode(browser, html)
            print(
                "Instalacja gry w podkatalogu, praca offline, odzyskanie gry i odinstalowanie: OK"
            )
        if file_browser != "chromium":
            with run(temp, file_browser) as (browser, _):
                file_mode(browser, html)
