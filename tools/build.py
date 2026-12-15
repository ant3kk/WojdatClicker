"""Pakuj projekt w statyczny ZIP dla Pages i przenośny HTML. Python 3.9+."""

import argparse
import base64
import hashlib
from html import escape
import json
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit
import zipfile

ROOT = Path(__file__).resolve().parents[1]
APP_NAME = "Wojdat-Clicker-Beta-1.0"
MIMES = {".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2"}


def data_uri(path):
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return "data:" + MIMES[path.suffix] + ";base64," + data


def standalone():
    page = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "style.css").read_text(encoding="utf-8")
    css = re.sub(
        r"url\((assets/fonts/[^)]+)\)", lambda m: "url(" + data_uri(ROOT / m[1]) + ")", css
    )
    page = page.replace(
        '<link rel="stylesheet" href="style.css">', "<style>\n" + css + "\n</style>"
    )
    page = re.sub(r'<link rel="(?:manifest|apple-touch-icon)"[^>]*>', "", page)
    page = page.replace(
        'href="assets/icon-192.png"', 'href="' + data_uri(ROOT / "assets/icon-192.png") + '"'
    )
    # Pierwsza klatka pojawi się w render() przy starcie aplikacji.
    page = page.replace(' src="assets/forms/0.webp"', "")
    script = r'<script defer src="(src/[^"]+)"></script>'
    names = re.findall(script, page)
    expected = {p.relative_to(ROOT).as_posix() for p in (ROOT / "src").glob("*.js")}
    if (
        not names
        or names[-1] != "src/ui.js"
        or set(names) != expected
        or len(names) != len(expected)
    ):
        raise ValueError("Sprawdź listę skryptów w index.html i ich kolejność.")
    page = re.sub(script, "", page)
    if re.search(r'(?:src|href)="(?!data:)|url\((?!data:)', page):
        raise ValueError("Przenośny HTML nadal odwołuje się do zewnętrznego zasobu.")
    files = sorted((ROOT / "assets").rglob("*.webp"))
    assets = {x.relative_to(ROOT).as_posix(): data_uri(x) for x in files}
    sources = [
        "globalThis.WC={url:(function(a){return function(path){return a[path]||path}})("
        + json.dumps(assets, separators=(",", ":"))
        + ")};"
    ]
    sources.extend((ROOT / f).read_text(encoding="utf-8") for f in names)
    assert all("</script" not in s.lower() for s in sources)
    fonts = sorted((ROOT / "assets/fonts").glob("LICENSE-*.txt"))
    licenses = "\n\n".join(escape(x.read_text(encoding="utf-8")) for x in fonts)
    appendix = (
        "<pre hidden>" + licenses + "</pre>\n<script>\n" + "\n".join(sources) + "\n</script>\n"
    )
    return page.replace("</body>", appendix + "</body>")


def project_files():
    for name in [
        "index.html",
        "style.css",
        "README.md",
        ".gitignore",
        ".nojekyll",
        "sw.js",
        "precache.js",
        "manifest.webmanifest",
    ]:
        yield ROOT / name
    for folder in ("src", "assets", "tests", "tools", "docs"):
        for file in sorted((ROOT / folder).rglob("*")):
            if (
                file.is_file()
                and "__pycache__" not in file.parts
                and file.suffix in {".js", ".py", ".md", ".txt", ".svg", ".webp", ".woff2", ".png"}
            ):
                yield file


def cache_index():
    files = [
        path
        for path in project_files()
        if path.relative_to(ROOT).parts[0]
        in ("index.html", "style.css", "manifest.webmanifest", "assets", "src")
        and path.suffix != ".txt"
    ]
    paths = [path.relative_to(ROOT).as_posix() for path in files]
    h = hashlib.sha256()
    for path in files + [ROOT / "sw.js"]:
        h.update(path.relative_to(ROOT).as_posix().encode())
        h.update(path.read_bytes())
    version = h.hexdigest()[:20]
    text = (
        "// Plik generowany przez tools/build.py.\nself.WOJDAT_RELEASE="
        + json.dumps(version)
        + ";\n"
    )
    text += "self.WOJDAT_FILES=" + json.dumps(paths, ensure_ascii=False, indent=2) + ";\n"
    return text


def check_links(files):
    """Sprawdź odsyłacze w instrukcji względem zawartości ZIP-a."""
    paths = set(files)
    folders = {p for f in paths for p in f.parents if p == ROOT or ROOT in p.parents}
    for source in files:
        if source.suffix != ".md":
            continue
        text = source.read_text(encoding="utf-8")
        links = re.findall(r"\]\(([^)]+)\)", text) + re.findall(r'(?:src|href)="([^"]+)"', text)
        for ref in links:
            url = urlsplit(ref)
            if url.scheme or url.netloc:
                continue
            target = (source.parent / unquote(url.path)).resolve() if url.path else source
            if target not in paths and target not in folders:
                raise ValueError(f"{source.name} – brak w paczce pliku lub folderu {ref}")
            if url.fragment and target.suffix == ".md":
                body = target.read_text(encoding="utf-8")
                anchors = set(re.findall(r'<a id="([^"]+)"', body))
                for title in re.findall(r"^#+ (.*)$", body, flags=re.MULTILINE):
                    anchors.add(re.sub(r"[^\w -]", "", title.lower()).replace(" ", "-"))
                if unquote(url.fragment) not in anchors:
                    raise ValueError(f"{source.name} – brak sekcji {ref}")


def pack(out):
    files = list(project_files())
    check_links(files)
    with zipfile.ZipFile(out, "w") as archive:
        for path in files:
            if path.resolve() != path:
                raise ValueError(f"Zamiast łącza symbolicznego dodaj plik do projektu – {path}")
            meta = zipfile.ZipInfo(path.relative_to(ROOT).as_posix(), (2026, 1, 1, 0, 0, 0))
            meta.external_attr = 0o100644 << 16
            archive.writestr(
                meta, path.read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9
            )
    with zipfile.ZipFile(out) as archive:
        assert archive.testzip() is None
        assert "index.html" in archive.namelist()
        assert "README.md" in archive.namelist()
        assert len(archive.namelist()) == len(files)


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--out", type=Path, default=ROOT / "dist")
    args.add_argument("--html-only", action="store_true")
    opt = args.parse_args()
    opt.out.mkdir(exist_ok=True, parents=True)
    (ROOT / "precache.js").write_text(cache_index(), encoding="utf-8")
    html = opt.out / (APP_NAME + ".html")
    html.write_text(standalone(), encoding="utf-8")
    outputs = [html]
    if not opt.html_only:
        archive = opt.out / (APP_NAME + ".zip")
        pack(archive)
        outputs.append(archive)
    for path in outputs:
        print(path.name, path.stat().st_size, "B", hashlib.sha256(path.read_bytes()).hexdigest())
