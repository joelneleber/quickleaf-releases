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


def check_demo(page, desktop=False):
    demo = page.locator(".ridge")
    expect(demo).to_be_visible()
    rows = demo.locator("#branches button.r-file")
    expect(rows).to_have_count(10)
    expect(page.locator("#flat")).to_have_attribute("aria-pressed", "true")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.fill("#filter", ".mp4")
    expect(rows).to_have_count(2)
    page.fill("#filter", "")
    expect(rows).to_have_count(10)
    cabin = demo.locator('#branches button[data-name="Cabin.jpg"]')
    cabin.click()
    if desktop:
        expect(page.locator("#r-preview")).to_be_visible()
        page.keyboard.press("Space")
        expect(page.locator("#r-peek")).to_be_visible()
        page.keyboard.press("Space")
        expect(page.locator("#r-peek")).to_be_hidden()
        demo.locator('#branches button.r-file:not([data-name="Cabin.jpg"])').first.click(modifiers=["Control"])
        page.keyboard.press("Enter")
        expect(page.locator("#r-viewer")).to_be_visible()
        expect(page.locator("#r-viewer .r-tile")).to_have_count(2)
        page.keyboard.press("Escape")
        expect(page.locator("#r-viewer")).to_be_hidden()
        demo.locator('button[data-name="Field notes.md"]').click()
        page.keyboard.press("Shift+ArrowUp")
        page.keyboard.press("Shift+ArrowUp")
        expect(demo.locator('#branches button[aria-pressed="true"]')).to_have_count(3)
        page.keyboard.press("Space")
        page.keyboard.press("ArrowDown")
        preview_name = page.locator("#r-peek b").inner_text()
        page.keyboard.press("Enter")
        expect(page.locator("#r-viewer .r-tile")).to_have_count(1)
        expect(page.locator("#r-viewer .r-tile button")).to_have_text(preview_name)
        page.keyboard.press("Escape")
        expect(demo.locator('#branches button[aria-pressed="true"]')).to_have_count(3)
    page.click("#r-reset")
    page.click("#r-compare")
    expect(page.locator("#r-viewer .r-tile")).to_have_count(3)
    expect(page.locator("#r-viewer table")).to_contain_text("20:42")
    page.click("#r-tab")
    page.click("#r-reset")
    for name in ("Night sky.png", "Headland.png", "River bend.png", "Cabin.jpg"):
        demo.locator(f'button.r-file[data-name="{name}"]').click()
        page.wait_for_function("document.querySelector('#r-sample img')?.naturalWidth > 0")
    for name in ("Cabin spin.mp4", "Expedition.mp4"):
        demo.locator(f'button.r-file[data-name="{name}"]').click()
        page.locator("#r-sample video").evaluate("v=>v.play()")
        page.wait_for_function("document.querySelector('#r-sample video').currentTime > .1")
    page.click("#r-reset")
    page.click("#flat")
    expect(rows).to_have_count(5)
    rows.filter(has_text="Photos").dblclick()
    expect(cabin).to_be_visible()
    page.click("#r-up")
    expect(rows).to_have_count(5)
    page.click("#r-gallery")
    expect(page.locator("#r-gallery")).to_have_attribute("aria-pressed", "true")
    page.click("#columns")
    expect(page.locator("#columns")).to_have_attribute("aria-pressed", "true")


def check_home(page):
    menu = page.locator("#menu")
    menu.press("Enter")
    page.keyboard.press("Tab")
    expect(page.locator("#nav a").first).to_be_focused()
    page.keyboard.press("Escape")
    expect(menu).to_be_focused()
    expect(page.locator("#nav")).to_be_hidden()

    expect(page.locator("#headline")).to_have_text("Open your world.")
    page.click('.opening-copy a[href="#project"]')
    expect(page.locator(".pin")).to_have_attribute("data-step", "7")
    expect(page.locator(".ridge")).to_be_visible()
    page.go_back()
    expect(page.locator(".pin")).to_have_attribute("data-step", "0")
    page.click('.opening-copy a[href="#browse"]')
    expect(page.locator(".pin")).to_have_attribute("data-step", "1")
    for step, target in enumerate(["dissolve", "compare", "timing", "review", "assistant", "project"], 2):
        page.click(f'.compact-tour .next[href="#{target}"]')
        expect(page.locator(".pin")).to_have_attribute("data-step", str(step))
    check_demo(page)
    page.click(".replay")
    expect(page.locator(".pin")).to_have_attribute("data-step", "6")
    page.click(".scene-link")
    expect(page.locator("#reader")).to_be_visible()
    expect(page.locator("#demo-library")).to_be_hidden()
    page.click("#project-mode")
    expect(page.locator(".ridge")).to_be_visible()
    page.click("#demo-library")
    page.wait_for_function("location.hash === '#types'")
    expect(page.locator("#demo-library")).to_be_hidden()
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
    page.evaluate("document.querySelector('#types').scrollIntoView()")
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

    page.evaluate("location.hash = 'download'")
    beta = json.loads((ROOT / "beta.json").read_text(encoding="utf-8"))
    expect(page.locator("#version")).to_have_text(beta["version"])
    base = f"https://github.com/joelneleber/quickleaf-releases/releases/download/v{beta['version']}-beta/"
    for system in ("Windows", "macOS", "Linux"):
        page.click(f'[data-os="{system}"]')
        expected = {base + f for f in beta["files"] if f.startswith("Quickleaf-" + system)
                    and not f.endswith("-libraries.zip")}
        urls = page.locator("#packages a").evaluate_all("els => els.map(el => el.href)")
        assert expected and sorted(urls) == sorted(expected), (system, urls)


def check_bookmarks(page, origin):
    page.goto(origin + "#assistant")
    page.click('.steps-nav a[href="#project"]')
    expect(page.locator(".pin")).to_have_attribute("data-step", "7")
    check_demo(page, desktop=True)
    for name, document in (("watch", "media"), ("agents", "agents"), ("examples", "examples")):
        page.goto(origin + "index.html#" + name)
        expect(page.locator("#reader")).to_be_visible()
        page.wait_for_function("""doc => document.querySelector('#reader').contentWindow.location.href
                             .includes(doc + '.html?embed')""", arg=document)
        expect(page.frame_locator("#reader").locator("main")).to_be_visible()

    # Returning to an already selected bookmark must work without a hashchange.
    page.evaluate("scrollTo({top: 0, behavior: 'instant'})")
    expect(page.locator(".pin")).to_have_attribute("data-step", "0")
    page.click('#nav a[href="#examples"]')
    expect(page.locator(".pin")).to_have_attribute("data-step", "7")
    expect(page.locator("#reader")).to_be_visible()

    for name in ("faq", "tools", "speed", "trace", "workflows"):
        page.evaluate("name => location.hash = name", name)
        expect(page.locator(f".hands-on #panel-{name}")).to_be_visible()
        page.wait_for_function("Math.abs(document.querySelector('#types').getBoundingClientRect().top) < 2")


def check_transitions(page, origin):
    page.emulate_media(reduced_motion="no-preference")
    page.goto(origin + "index.html")
    for width in (390, 1280):
        page.set_viewport_size({"width": width, "height": 850})
        page.evaluate("scrollTo({top: 0, behavior: 'instant'})")
        expect(page.locator(".pin")).to_have_attribute("data-step", "0")
        # The first frame should show the product itself, including part of the photo.
        assert page.locator(".scene-photo img").bounding_box()["y"] < 850 * .84
        page.mouse.move(width // 2, 400)
        page.mouse.wheel(0, 100)
        page.wait_for_function("scrollY > 0")
        assert page.evaluate("scrollY <= document.querySelector('#browse').offsetTop + 1")
        for fraction in (.35, .5, .65):
            page.evaluate("""x => scrollTo({top:document.querySelector('#browse').offsetTop*x,
                                            behavior:'instant'})""", fraction)
            expect(page.locator(".pin")).to_have_attribute("data-step", "0" if fraction < .47 else "1")
            active = page.locator('.opening-copy[aria-hidden="false"], .narration section[aria-hidden="false"]')
            expect(active).to_have_count(1)
            expect(active).to_have_css("opacity", "1")
            expect(page.locator(".opening-copy:visible, .narration section:visible")).to_have_count(1)
            assert page.evaluate("""() => {
                const windowTop = document.querySelector('.showcase').getBoundingClientRect().top;
                const text = document.querySelector('.opening-copy[aria-hidden="false"], .narration section[aria-hidden="false"]');
                return text.getBoundingClientRect().bottom <= windowTop &&
                       Number(getComputedStyle(text).opacity) === 1;
            }""")
        page.evaluate("document.querySelector('#browse').scrollIntoView({behavior:'instant'})")
        page.mouse.wheel(0, 120)
        page.wait_for_function("scrollY > document.querySelector('#browse').offsetTop")
        expect(page.locator(".pin")).to_have_attribute("data-step", "1")
        expect(page.locator(".scene-tree .directory").first).to_have_css("opacity", "1")
        for beat in (1.5, 2.5, 3.5, 4.5, 5.5, 6.5):
            page.evaluate("""beat => {
                const anchors = document.querySelectorAll('.scene-anchor');
                const i = Math.floor(beat);
                scrollTo({top: (anchors[i-1].offsetTop + anchors[i].offsetTop)/2, behavior:'instant'});
            }""", beat)
            page.evaluate("() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done(true))))")
            expect(page.locator('.narration section[aria-hidden="false"]')).to_have_css("opacity", "1")
            assert page.locator(".narration section").evaluate_all(
                "els => els.filter(el => !el.hidden && Number(getComputedStyle(el).opacity) > .9).length === 1")
            if beat == 5.5:
                expect(page.locator(".chat-result")).to_have_css("opacity", "1")
                expect(page.locator(".chat-evidence")).to_have_css("opacity", "1")
            if beat == 1.5:
                assert page.locator(".scene-tree").evaluate_all(
                    "els => els.some(el => Number(getComputedStyle(el).opacity) > .9)")
        page.evaluate("document.querySelector('#types').scrollIntoView({behavior:'instant'})")
        expect(page.locator(".pin")).to_have_attribute("data-step", "7")
        expect(page.locator(".hands-on")).to_be_visible()
        expect(page.locator(".hands-on")).to_have_css("opacity", "1")
        # Reverse through the stacked panes. Only the active preview may remain visible.
        for anchor, preview in (("assistant", ".agent-preview"), ("review", ".chart-preview"),
                                ("timing", ".race-preview"), ("compare", ".project-preview")):
            page.evaluate("id => document.getElementById(id).scrollIntoView({behavior:'instant'})", anchor)
            expect(page.locator(preview)).to_have_css("opacity", "1")
            expect(page.locator(".story-page:visible, .project-preview:visible")).to_have_count(1)
            expect(page.locator(".hands-on")).to_be_hidden()
            expect(page.locator(".scene-app")).to_have_css("opacity", "1")
        page.evaluate("""() => {
            for(const id of ['timing','review','assistant','review']){
                document.getElementById(id).scrollIntoView({behavior:'instant'});
                updateTour();
            }
        }""")
        expect(page.locator(".chart-preview")).to_have_css("opacity", "1")
        expect(page.locator(".narration section:visible")).to_have_count(1)


def check_guides(page, origin):
    page.emulate_media(reduced_motion="reduce")
    for width in (390, 1280):
        page.set_viewport_size({"width": width, "height": 830})
        for guide in ("examples", "agents", "media"):
            page.goto(origin + guide + ".html?embed")
            expect(page.locator("details.guide-fold[open]")).to_have_count(0)
            for summary in page.locator("details.guide-fold > summary").all():
                summary.click()
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (guide, width)
    for guide, target in (("examples", "formats"), ("examples", "tour"), ("agents", "results")):
        page.goto(origin + guide + ".html#" + target)
        expect(page.locator("#" + target)).to_be_visible()
    page.goto(origin + "index.html#workflows")
    page.click('[data-guide-section="results"]')
    expect(page.frame_locator("#reader").locator("#results")).to_be_visible()


def check_videos(page, origin):
    for name in ("examples.html", "media.html"):
        page.goto(origin + name)
        if name == "examples.html":
            page.locator("details.guide-fold").filter(has=page.locator("#viewer")).locator("summary").first.click()
            page.click('[aria-controls="together"]')
        video = page.locator("video").first
        expect(video).to_be_visible()
        video.evaluate("el => el.play()")
        page.wait_for_function("document.querySelector('video').currentTime > .1")
        assert video.evaluate("el => el.videoWidth === 1920 && el.videoHeight === 1080")
        video.evaluate("el => el.pause()")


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
            check_bookmarks(page, origin)
            check_transitions(page, origin)
            check_guides(page, origin)
            check_videos(page, origin)
            assert not errors, errors
        finally:
            browser.close()
            server.shutdown()
    print("Passed page links, widths, navigation, scroll tour, folder demo, catalog and downloads.")


if __name__ == "__main__":
    main()
