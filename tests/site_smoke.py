"""Run python tests/site_smoke.py with Playwright and its Chromium browser installed."""

import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import unquote, urlsplit

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check_pages(page, origin):
    targets, links = {}, []
    for name in ("agents.html", "media.html", "examples.html", "index.html"):
        page.goto(origin + name)
        page.evaluate("document.fonts.ready")
        for width in (1280, 390):
            page.set_viewport_size({"width": width, "height": 850})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (name, width)
        ids = page.locator("[id]").evaluate_all("els => els.map(el => el.id)")
        assert len(ids) == len(set(ids)), f"Duplicate id on {name}"
        targets[name] = set(ids)
        urls = page.locator("a[href],link[href],[src]").evaluate_all(
            "els => els.map(el => el.href || el.src)"
        )
        links.extend((name, url) for url in urls if url.startswith(origin))
    for source, url in links:
        parts = urlsplit(url)
        path = unquote(parts.path.lstrip("/")) or "index.html"
        assert (ROOT / path).is_file(), (source, url)
        if parts.fragment and path.endswith(".html"):
            assert unquote(parts.fragment) in targets[path], (source, url)


def check_home(page):
    menu = page.locator("#menu")
    menu.press("Enter")
    page.keyboard.press("Tab")
    expect(page.locator("#nav a").first).to_be_focused()
    page.keyboard.press("Escape")
    expect(menu).to_be_focused()
    expect(page.locator("#nav")).to_be_hidden()

    first = page.locator("[data-shot]").first
    expect(first).to_have_text("Browser")
    expect(first).to_have_attribute("aria-pressed", "true")
    expect(page.locator("#screen")).to_have_attribute("src", "images/files.png")
    page.click("#zoom")
    expect(page.get_by_role("dialog", name="Quickleaf · File browser")).to_be_visible()
    page.keyboard.press("Escape")

    page.click("#columns")
    page.get_by_role("button", name="Briefs").click()
    expect(page.locator("#branches .entry")).to_have_count(2)
    page.click("#flat")
    expect(page.locator("#branches .entry")).to_have_count(10)
    page.click("#videos")
    expect(page.locator("#branches .entry")).to_have_count(2)

    panel = page.locator(".type-browser")
    height = panel.bounding_box()["height"]
    folders = page.locator("#hits [data-group]")
    expect(folders).to_have_count(35)
    page.click("#list-view")
    expect(page.locator("#list-view")).to_have_attribute("aria-pressed", "true")
    folders.first.focus()
    page.keyboard.press("ArrowDown")
    page.keyboard.press("Enter")
    expect(page.locator("#type-path")).to_have_text("Video")
    page.click('[data-ext="mp4"]')
    expect(page.locator("#type-dialog")).to_be_visible()
    expect(page.locator("#cap strong")).to_have_text(".mp4")
    page.click("#dismiss-type")
    show_all = page.get_by_role("button", name="Show all", exact=True)
    assert panel.bounding_box()["height"] == height
    assert page.locator("#hits").evaluate("el => el.scrollHeight > el.clientHeight")
    expect(page.locator("#hits button")).to_have_count(366)
    expect(show_all).to_have_count(0)
    page.click("#type-back")
    expect(folders).to_have_count(35)
    page.click("#icons-view")
    page.set_viewport_size({"width": 1280, "height": 900})
    inspector = page.locator(".type-inspector")
    folders.first.hover()
    expect(inspector).to_be_hidden()
    page.click('[data-group="Document"]')
    page.locator('[data-ext="pdf"]').hover()
    expect(inspector).to_be_hidden()
    page.click('[data-ext="pdf"]')
    expect(page.locator("#cap .file-label")).to_have_text("Field guide.pdf")
    page.locator('[data-ext="docx"]').hover()
    expect(page.locator("#cap strong")).to_have_text(".pdf")
    page.locator('[data-ext="docx"]').focus()
    expect(page.locator("#cap strong")).to_have_text(".pdf")
    page.keyboard.press("Enter")
    expect(page.locator("#cap strong")).to_have_text(".docx")
    page.click("#close-inspector")
    expect(inspector).to_be_hidden()
    page.select_option("#type-sort", "reverse")
    expect(page.locator("#type-sort")).to_have_value("reverse")
    for ext, sample in [("csv", "trail,km,gain_m"), ("json", '"gain_m"'), ("py", "def miles")]:
        page.fill("#q", "." + ext)
        page.click("#hits button")
        expect(page.locator("#cap pre")).to_contain_text(sample)
    page.fill("#q", "video")
    matches = int(page.locator("#matchcount").inner_text().split()[0].replace(",", ""))
    expect(page.locator("#hits button")).to_have_count(matches)
    expect(show_all).to_have_count(0)
    page.fill("#q", ".1in")
    page.click("#hits button")
    expect(page.locator("#cap code")).to_have_text("ext:1in")
    page.check("#guided")
    expect(page.locator("#hits button")).to_have_count(0)
    page.fill("#q", "example.pdf")
    expect(page.locator("#hits button")).to_have_count(1)
    expect(inspector).to_be_hidden()
    page.click("#hits button")
    expect(page.locator("#cap strong")).to_have_text(".pdf")
    page.click("#clear-types")
    expect(page.locator("#type-path")).to_have_text("Document")
    page.click("#type-root")
    page.uncheck("#guided")
    expect(folders).to_have_count(35)

    beta = json.loads((ROOT / "beta.json").read_text(encoding="utf-8"))
    expect(page.locator("#version")).to_have_text(beta["version"])
    base = f"https://github.com/joelneleber/quickleaf-releases/releases/download/v{beta['version']}-beta/"
    for system in ("Windows", "macOS", "Linux"):
        page.click(f'[data-os="{system}"]')
        expected = {base + f for f in beta["files"] if f.startswith("Quickleaf-" + system)
                    and not f.endswith("-libraries.zip")}
        urls = page.locator("#packages a").evaluate_all("els => els.map(el => el.href)")
        assert expected and sorted(urls) == sorted(expected), (system, urls)


def main():
    if os.name == "nt":
        import ctypes
        if not ctypes.windll.kernel32.SetPriorityClass(ctypes.c_void_p(-1), 0x40):  # IDLE_PRIORITY_CLASS
            raise ctypes.WinError()
    else:
        os.nice(10)
    handler = partial(QuietHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        origin = f"http://127.0.0.1:{server.server_port}/"
        browser = pw.chromium.launch(headless=True)
        try:
            page = browser.new_page(reduced_motion="reduce", service_workers="block")
            page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(origin) else r.abort())
            page.add_init_script("Object.defineProperty(navigator, 'clipboard', {value: undefined})")
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.set_default_timeout(5000)
            check_pages(page, origin)
            check_home(page)
            assert not errors, errors
        finally:
            browser.close()
            server.shutdown()
    print("Passed page links, widths, navigation, gallery, folder demo, catalog and downloads.")


if __name__ == "__main__":
    main()
