"""Render the 22-second illustrated media review. Run python tests/render_review.py.

Requires Playwright Chromium, FFmpeg with libx264, and the website assets.
Pass --preview to render just the storyboard to the OS temp directory.
"""
import argparse
import base64
import os
from pathlib import Path
import subprocess
import tempfile

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FPS = 30
SECONDS = 22


def render(preview, poster_only):
    if os.name == "nt":
        import ctypes
        assert ctypes.windll.kernel32.SetPriorityClass(ctypes.c_void_p(-1), 0x40)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, args=["--disable-gpu"])
        page = browser.new_page()
        # Fulfill requests in memory from this checkout under one canvas-safe origin.
        def local_asset(route):
            path = (ROOT / route.request.url.removeprefix("http://review.local/")).resolve()
            if path.is_relative_to(ROOT) and path.is_file():
                route.fulfill(path=path)
            else:
                route.abort()

        page.route("**/*", local_asset)
        page.goto("http://review.local/tests/review_animation.html")
        page.evaluate("ready")

        def frame(t, quality=0, poster=False):
            uri = page.evaluate("([t,q,p]) => draw(t,q,p)", [t, quality, poster])
            return base64.b64decode(uri.split(",")[1])

        if preview:
            for i, t in enumerate([0, 2.45, 4.1, 5.6, 8, 11.5, 14.8, 17.5, 21]):
                (Path(tempfile.gettempdir()) / f"review-scene-{i}.jpg").write_bytes(frame(t, .9))
        elif not poster_only:
            outfile = ROOT / "examples" / "review-v2.mp4"
            cmd = [
                "ffmpeg", "-hide_banner", "-v", "error", "-y",
                "-f", "image2pipe", "-framerate", str(FPS), "-vcodec", "png", "-i", "-",
                "-an", "-c:v", "libx264", "-threads", "4", "-crf", "16", "-preset", "fast",
                "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(outfile),
            ]
            with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
                last = None
                for n in range(FPS * SECONDS):
                    # Several reading pauses have no moving elements.
                    t = n / FPS
                    for start, end in [(5.3, 5.9), (7.8, 9.1), (11.6, 12.9),
                                       (14.7, 15.5), (17.5, 18.7), (20.2, 22)]:
                        if start < t < end:
                            t = start
                    if last != t:
                        img = frame(t)
                        last = t
                    encoder.stdin.write(img)
                encoder.stdin.close()
                if encoder.wait():
                    raise RuntimeError("Encoding failed")
        if not preview:
            (ROOT / "images" / "review-v2.jpg").write_bytes(frame(14.9, .95, True))
        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview", action="store_true")
    parser.add_argument("--poster-only", action="store_true")
    render(**vars(parser.parse_args()))
