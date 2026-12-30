#!/usr/bin/env python3
"""Generate OAKORY Android brand assets: launcher icons, splash screens and
theme colors, replacing the Capacitor defaults with the OAKORY identity.

Palette (locked for the brand):
  Deep Navy  #0D1B2A   Dark Navy  #1B263B   Slate Blue #415A77
  Muted Sage #778D7A   Warm Beige #D4C4A8   Ivory Cream #F4F1DE
"""
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "android" / "app" / "src" / "main" / "res"

NAVY = (13, 27, 42)
DARK_NAVY = (27, 38, 59)
IVORY = (244, 241, 222)
BEIGE = (212, 196, 168)

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
FONT_SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

# The OAKORY mark, as drawn in src/assets/mark.svg, scaled to a size S.


def draw_mark(draw, S, x0, y0, ring_color=IVORY, line_color=BEIGE, ring_w_ratio=0.0547):
    """Draw the brand mark inside a box of side S starting at (x0, y0)."""
    s = S / 64.0
    cx = x0 + S / 2
    cy = y0 + S / 2
    rx = S * 0.25
    ry = S * 0.296875
    w = S * ring_w_ratio
    draw.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], outline=ring_color, width=max(1, int(w)))
    line_w = max(1, int(S * 0.0375))
    # Vertical axis
    draw.line([(cx, cy - S * 0.25), (cx, cy + S * 0.25)], fill=line_color, width=line_w)
    # Two diagonals
    draw.line([(cx, cy), (cx + 7 * s, cy - 6 * s)], fill=line_color, width=line_w)
    draw.line([(cx, cy + 6 * s), (cx - 7 * s, cy)], fill=line_color, width=line_w)


def rounded_icon(size, radius):
    """Navy background at 4x, then downscaled. Corners stay navy (square) so
    launchers without a squircle mask never show black corners; the rounded
    corner radius is kept for launchers that apply their own mask."""
    SS = 4
    img = Image.new("RGBA", (size * SS, size * SS), NAVY + (255,))
    d = ImageDraw.Draw(img)
    r = radius * SS
    d.rounded_rectangle([0, 0, size * SS - 1, size * SS - 1], radius=r, fill=NAVY + (255,))
    img = img.resize((size, size), Image.LANCZOS)
    return img


def make_launcher_icons():
    """ic_launcher / ic_launcher_round PNGs for every density."""
    sizes = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
    for density, size in sizes.items():
        folder = RES / f"mipmap-{density}"
        folder.mkdir(parents=True, exist_ok=True)
        radius = int(size * 0.22)
        img = rounded_icon(size, radius)
        draw_mark(ImageDraw.Draw(img), size, 0, 0)
        img.save(folder / "ic_launcher.png")
        img.save(folder / "ic_launcher_round.png")
        print(f"launcher {density} ({size}px)")


def make_launcher_foreground():
    """Adaptive-icon foreground: the mark on a transparent canvas."""
    # Adaptive foreground canvas is 108dp; PNGs are 3x the density.
    for density, dp in [("mdpi", 108), ("hdpi", 108), ("xhdpi", 108), ("xxhdpi", 108), ("xxxhdpi", 108)]:
        folder = RES / f"mipmap-{density}"
        size = dp * (1 if density == "mdpi" else 1.5 if density == "hdpi" else 2 if density == "xhdpi" else 3 if density == "xxhdpi" else 4)
        size = int(size)
        SS = 4
        img = Image.new("RGBA", (size * SS, size * SS), (0, 0, 0, 0))
        # The mark occupies the central 66% (the adaptive safe zone).
        draw_mark(ImageDraw.Draw(img), int(size * 0.66 * SS), (size * SS * 0.17), (size * SS * 0.17))
        img = img.resize((size, size), Image.LANCZOS)
        img.save(folder / "ic_launcher_foreground.png")
        print(f"foreground {density} ({size}px)")


def text_spread(draw, text, cx, cy, font, fill, tracking):
    """Draw text centered with letter tracking, returning nothing."""
    widths = [draw.textlength(ch, font=font) for ch in text]
    total = sum(widths) + tracking * (len(text) - 1)
    x = cx - total / 2
    for ch, w in zip(text, widths):
        draw.text((x, cy), ch, font=font, fill=fill)
        x += w + tracking


def make_splash():
    """Navy splash with the OAKORY wordmark, for port and land at all densities."""
    layouts = {
        "drawable-port-mdpi": (320, 480, 1),
        "drawable-port-hdpi": (480, 800, 1.5),
        "drawable-port-xhdpi": (720, 1280, 2),
        "drawable-port-xxhdpi": (960, 1600, 3),
        "drawable-port-xxxhdpi": (1280, 1920, 4),
        "drawable-land-mdpi": (480, 320, 1),
        "drawable-land-hdpi": (720, 480, 1.5),
        "drawable-land-xhdpi": (1080, 720, 2),
        "drawable-land-xxhdpi": (1440, 960, 3),
        "drawable-land-xxxhdpi": (1920, 1280, 4),
    }
    for folder_name, (w, h, scale) in layouts.items():
        folder = RES / folder_name
        folder.mkdir(parents=True, exist_ok=True)
        SS = 4
        img = Image.new("RGBA", (w * SS, h * SS), NAVY + (255,))
        d = ImageDraw.Draw(img)

        # Subtle radial glow behind the wordmark for a premium feel.
        glow = Image.new("RGBA", (w * SS, h * SS), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glow)
        glow_r = int(min(w, h) * 0.55 * SS)
        for r in range(glow_r, 0, -8):
            alpha = max(0, int(28 * (1 - r / glow_r)))
            gd.ellipse(
                [w * SS / 2 - r, h * SS / 2 - r * (0.9 if h > w else 1.2),
                 w * SS / 2 + r, h * SS / 2 + r * (0.9 if h > w else 1.2)],
                fill=(212, 196, 168, alpha),
            )
        img = Image.alpha_composite(img, glow)
        d = ImageDraw.Draw(img)

        word_size = int(min(w, h) * 0.17 * SS)
        font = ImageFont.truetype(FONT, word_size)
        tracking = int(word_size * 0.06)
        text_spread(d, "OAKORY", w * SS / 2, h * SS / 2 - word_size * 0.75, font, IVORY + (255,), tracking)

        tag_size = int(min(w, h) * 0.032 * SS)
        tag_font = ImageFont.truetype(FONT_SANS, tag_size)
        tag = "LUXURY CLOTHING"
        text_spread(d, tag, w * SS / 2, h * SS / 2 + word_size * 0.55, tag_font, BEIGE + (235,), int(tag_size * 0.5))

        img = img.resize((w, h), Image.LANCZOS).convert("RGB")
        img.save(folder / "splash.png")
        print(f"splash {folder_name} ({w}x{h})")


def write_theme_files():
    """Colors + status-bar theming in the OAKORY palette."""
    colors = RES / "values" / "colors.xml"
    colors.write_text(
        """<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">#0D1B2A</color>
    <color name="colorPrimaryDark">#0A1520</color>
    <color name="colorAccent">#D4C4A8</color>
    <color name="oakory_navy">#0D1B2A</color>
    <color name="oakory_status_bar">#0D1B2A</color>
</resources>
"""
    )

    styles = RES / "values" / "styles.xml"
    styles.write_text(
        """<?xml version="1.0" encoding="utf-8"?>
<resources>

    <!-- Base application theme. -->
    <style name="AppTheme" parent="Theme.AppCompat.Light.DarkActionBar">
        <!-- OAKORY palette. -->
        <item name="colorPrimary">@color/colorPrimary</item>
        <item name="colorPrimaryDark">@color/colorPrimaryDark</item>
        <item name="colorAccent">@color/colorAccent</item>
    </style>

    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:background">@null</item>
        <!-- Navy status bar with light (ivory) icons, matching the app. -->
        <item name="android:statusBarColor">@color/oakory_status_bar</item>
        <item name="android:navigationBarColor">@color/oakory_navy</item>
        <item name="android:windowLightStatusBar">true</item>
    </style>

    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">@drawable/splash</item>
        <item name="android:statusBarColor">@color/oakory_status_bar</item>
        <item name="android:navigationBarColor">@color/oakory_navy</item>
        <item name="android:windowLightStatusBar">true</item>
    </style>
</resources>
"""
    )
    print("colors.xml + styles.xml written")


def patch_adaptive_background():
    """Adaptive icon background uses the OAKORY navy."""
    bg = RES / "values" / "ic_launcher_background.xml"
    bg.write_text(
        """<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#0D1B2A</color>
</resources>
"""
    )
    print("adaptive background -> #0D1B2A")


def make_web_icons():
    """Web app icons (apple-touch-icon, PWA icons) in public/icons."""
    out = ROOT / "public" / "icons"
    out.mkdir(parents=True, exist_ok=True)
    for size, name in [(180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = rounded_icon(size, int(size * 0.22))
        draw_mark(ImageDraw.Draw(img), size, 0, 0)
        img.convert("RGB").save(out / name)
        print(f"web icon {name} ({size}px)")


if __name__ == "__main__":
    make_launcher_icons()
    make_launcher_foreground()
    make_splash()
    write_theme_files()
    patch_adaptive_background()
    make_web_icons()
    print("All OAKORY Android assets generated.")
