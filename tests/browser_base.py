"""Lokalny serwer katalogu gry i Chromium do testów interfejsu."""

import contextlib
import functools
import http.server
import os
from pathlib import Path
import shutil
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get("WC_SCREENSHOTS", "/tmp/wojdat-screens"))
OUT.mkdir(exist_ok=True, parents=True)


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass


@contextlib.contextmanager
def run(root=ROOT, browser_name="chromium"):
    handler = functools.partial(Handler, directory=str(root))
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                options = {}
                local = shutil.which("chromium")
                if browser_name == "chromium" and local:
                    options["executable_path"] = local
                if browser_name == "webkit" and os.environ.get("WC_WPE"):
                    options["executable_path"] = pw.webkit.executable_path
                b = getattr(pw, browser_name).launch(**options)
                yield b, "http://127.0.0.1:%s/" % server.server_port
                b.close()
        finally:
            server.shutdown()
