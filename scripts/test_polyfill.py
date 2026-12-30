#!/usr/bin/env python3
"""Simulate an old Android WebView (Chrome 61-63: supports ES modules but
lacks ResizeObserver / IntersectionObserver) and verify the polyfill in
index.html lets the app render instead of throwing at init."""
import time
from playwright.sync_api import sync_playwright

STRIP = """
(function () {
  try { delete window.ResizeObserver; } catch (e) {}
  try { Object.defineProperty(window, 'ResizeObserver',
        { value: undefined, configurable: true, writable: true }); } catch (e) {}
  try { delete window.IntersectionObserver; } catch (e) {}
  try { Object.defineProperty(window, 'IntersectionObserver',
        { value: undefined, configurable: true, writable: true }); } catch (e) {}
})();
"""


def run(label, url):
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage"])
        ctx = b.new_context(viewport={"width": 390, "height": 844},
                            is_mobile=True, has_touch=True)
        pg = ctx.new_page()
        pg.add_init_script(STRIP)
        errors = []
        pg.on("pageerror", lambda e: errors.append("PAGEERROR: " + str(e)))
        pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        pg.goto(url, wait_until="networkidle", timeout=30000)
        time.sleep(2.5)
        ro = pg.evaluate("typeof window.ResizeObserver")
        io = pg.evaluate("typeof window.IntersectionObserver")
        root = pg.evaluate("document.getElementById('root')?.childElementCount")
        txt = pg.evaluate("document.body.innerText.slice(0, 90)")
        print(f"[{label}]")
        print(f"  ResizeObserver after load: {ro}")
        print(f"  IntersectionObserver after load: {io}")
        print(f"  root children: {root}")
        print(f"  text: {txt!r}")
        if errors:
            print(f"  ERRORS: {errors[:4]}")
        else:
            print("  console: clean (no errors)")
        b.close()


print("=== Simulating old WebView (constructors removed) ===")
run("dist  (polyfill present)", "file:///home/user/dist/index.html")
