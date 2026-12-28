"""Render the North Ridge product tour from the actual scroll scenes with Playwright and FFmpeg."""
import os
import subprocess
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
if os.name == 'nt':
    import ctypes
    assert ctypes.windll.kernel32.SetPriorityClass(ctypes.c_void_p(-1), 0x40)
else:
    os.nice(10)

def local(route):
    url = urlsplit(route.request.url)
    path = (root / url.path.lstrip('/')).resolve()
    if url.hostname == 'demo.local' and path.is_relative_to(root) and path.is_file():
        route.fulfill(path=path)
    else:
        route.abort()

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width':1280,'height':720}, device_scale_factor=1.5)
    page.route('**/*', local)
    page.goto('http://demo.local/index.html')
    page.evaluate('document.fonts.ready')
    page.add_style_tag(content="""
        #top header,.steps-nav,.scene-link,.begin-tour{display:none}
        .pin *{animation:none!important;transition:none!important}
        .journey{padding-bottom:42px}
        .narration{height:16svh}
        .showcase{height:63svh}
        .scene-app{font-size:15px}
        .scene-notes article{padding:.75em 1.1em}
        .scene-sheet :is(td,th){padding:.32em 1em}
        .mock-flat{visibility:visible}
        .scene-photo{transition:none}
        .pin[data-step="2"] .mock-flat{box-shadow:0 0 0 2px #88ebc5}
    """)
    page.evaluate("window.removeEventListener('scroll',queueTour)")
    def frame(t):
        page.evaluate('''p=>{
            updateTour(p);
            // Scrub the CSS comparison transition at the encoder's frame rate.
            pin.style.setProperty('--pair',ramp((p-2.39)/.22));
            const opacity = ramp(Math.min(...[.47,1.5,2.5].map(edge=>Math.abs(edge-p)))/.11);
            document.querySelector('.narration').style.opacity=opacity;
            document.querySelector('.opening-copy').style.opacity=opacity;
        }''', t)
        return page.screenshot(type='jpeg',quality=96)
    (root/'images/north-tour.jpg').write_bytes(frame(3))
    cmd=['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg',
         '-i','-','-an','-c:v','libx264','-crf','16','-threads','4','-pix_fmt','yuv420p',
         '-movflags','+faststart',str(root/'examples/north-tour.mp4')]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as encoder:
        last=None
        for i in range(30*16):
            sec=i/30
            position=sum(max(0,min(1,(sec-start)/duration)) for start,duration in [(0,2.3),(5,2.8),(10,3.1)])
            if position!=last:
                buf=frame(position)
                last=position
            encoder.stdin.write(buf)
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('Video encoding failed')
    browser.close()
