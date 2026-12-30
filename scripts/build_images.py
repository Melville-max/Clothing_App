"""Builds public/images and src/data/images.ts from the licensed Pexels originals.

Run from the project root:  python3 scripts/build_images.py   (needs Pillow)

Each entry: key, Pexels id, focal point in percent, alt text, and an optional
detail crop (centre x, centre y, width) as fractions of the original.
"""
import json, os, urllib.request
from PIL import Image

CACHE = os.path.expanduser("~/.cache/o")
OUT = "public/images"

PHOTOS = [
    # Campaign
    ("hero-walk", 5119208, (50, 66), "A lone figure in a long coat crossing a dune under a slate-blue sky"),
    ("hero-pair", 5120187, (39, 50), "Two models in beige trench coats seated on a dune"),
    ("campaign-group", 5120200, (14, 60), "Models in long beige coats standing together in the dunes, casting long shadows"),
    ("campaign-ridge", 5119201, (50, 45), "A model in a long beige coat and black boots standing on a sand ridge"),
    ("campaign-duo", 5120188, (45, 35), "Two models in beige trench coats, hands raised, in the desert"),
    ("campaign-run", 5120189, (50, 60), "Three models in long coats running through the dunes"),
    ("campaign-dune", 5119207, (2, 70), "A figure in a long beige coat walking along the crest of a dune"),
    # Editorial
    ("essential-lead", 20511135, (55, 40), "Model with long dark hair in an ivory cable-knit wool sweater"),
    ("atelier-machine", 5830696, (50, 50), "A tailor's hands guiding cloth through a sewing machine"),
    ("atelier-needle", 6461169, (50, 50), "Hands threading a needle over cloth"),
    # Products
    ("aldwyn-1", 19169185, (50, 22), "Belted camel wool coat worn on a station platform"),
    ("aldwyn-2", 19169498, (45, 28), "Long beige coat worn against a stone wall"),
    ("aldwyn-3", 19169185, (50, 50), "Close view of the camel wool and belt", (.5, .5, .44)),
    ("marlow-1", 4456729, (50, 88), "Double-breasted sand trench coat with a high collar"),
    ("marlow-2", 4456719, (50, 45), "Sand trench coat worn seated"),
    ("marlow-3", 4456729, (50, 50), "Close view of the trench front and buttons", (.5, .64, .44)),
    ("harcourt-1", 26100314, (48, 3), "Full-length stone trench coat with a belted waist"),
    ("harcourt-2", 26100314, (50, 50), "Close view of the double-breasted front and belt", (.49, .36, .36)),
    ("thorne-1", 19169360, (30, 18), "Black wool coat worn over a white sweater"),
    ("thorne-2", 19169360, (50, 50), "Close view of the black wool coat", (.38, .56, .56)),
    ("ashdown-1", 20876216, (50, 55), "Long grey trench coat worn over a black dress"),
    ("ashdown-2", 20876216, (50, 50), "Close view of the grey coat", (.5, .52, .44)),
    ("isola-1", 26079028, (50, 88), "Cobalt blue coat worn beside an open gate"),
    ("isola-2", 23541824, (50, 80), "Cobalt blue coat worn with a scarf"),
    ("isola-3", 23541824, (50, 50), "Close view of the cobalt coat", (.5, .62, .42)),
    ("rowe-1", 15442084, (35, 42), "Navy tailored suit with a white shirt and patterned tie"),
    ("rowe-2", 15442084, (50, 50), "Close view of the navy jacket front", (.42, .42, .42)),
    ("alder-1", 8460704, (38, 36), "Ink blue blazer worn with black trousers"),
    ("alder-2", 8460704, (50, 50), "Close view of the ink blue blazer", (.42, .36, .38)),
    ("solent-1", 9154713, (50, 52), "White suit worn with a blue shirt on a bridge"),
    ("solent-2", 9154708, (60, 92), "White suit worn on an outdoor staircase"),
    ("solent-3", 9154713, (50, 50), "Close view of the white suit jacket", (.5, .46, .44)),
    ("corin-1", 40823249, (50, 35), "Navy dress worn on a stone staircase"),
    ("corin-2", 40823236, (50, 28), "Navy dress worn on a balcony"),
    ("corin-3", 40823249, (50, 50), "Close view of the navy dress", (.5, .62, .52)),
    ("ferrand-1", 20511136, (30, 5), "Ivory wool sweater on a model with long dark hair"),
    ("ferrand-2", 20511136, (50, 50), "Close view of the ivory knit", (.56, .74, .6)),
    ("wren-1", 7760233, (35, 78), "Cocoa roll-neck sweater worn with black trousers"),
    ("wren-2", 7760233, (50, 50), "Close view of the roll-neck knit", (.38, .78, .5)),
    ("tilde-1", 7760234, (65, 55), "Oversized oat knit sweater"),
    ("tilde-2", 7760234, (50, 50), "Close view of the oat knit", (.62, .7, .5)),
    ("cole-1", 27028696, (55, 70), "Cream turtleneck sweater worn with black trousers"),
    ("cole-2", 27028696, (50, 50), "Close view of the cream turtleneck", (.52, .46, .44)),
    ("hale-1", 7945664, (72, 25), "White cotton shirt with a turned-up collar"),
    ("hale-2", 7945663, (50, 45), "White shirt tucked into belted trousers"),
    ("orme-1", 7945660, (40, 92), "Beige high-waisted trousers with a black belt and white shirt"),
    ("orme-2", 7945662, (48, 90), "Beige trousers worn with a loose white shirt"),
    ("vesper-1", 20357200, (45, 20), "Cream dress with a high neckline and long sleeves"),
    ("vesper-2", 20357200, (50, 50), "Close view of the cream dress", (.48, .66, .56)),
    ("maren-1", 13776727, (52, 35), "Eucalyptus satin midi dress with full sleeves"),
    ("maren-2", 13776727, (50, 50), "Close view of the satin dress", (.52, .38, .42)),
]


def original(photo_id: int) -> Image.Image:
    os.makedirs(CACHE, exist_ok=True)
    path = f"{CACHE}/{photo_id}.jpg"
    if not os.path.exists(path):
        url = f"https://images.pexels.com/photos/{photo_id}/pexels-photo-{photo_id}.jpeg?auto=compress&cs=tinysrgb&w=2600"
        request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(request) as response, open(path, "wb") as file:
            file.write(response.read())
    return Image.open(path).convert("RGB")


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    manifest = {}
    for key, photo_id, focus, alt, *crop in PHOTOS:
        image = original(photo_id)
        if crop:
            cx, cy, fraction = crop[0]
            w = image.width * fraction
            h = min(w * 1.25, image.height)
            left = min(max(cx * image.width - w / 2, 0), image.width - w)
            top = min(max(cy * image.height - h / 2, 0), image.height - h)
            image = image.crop((round(left), round(top), round(left + w), round(top + h)))
        wide = image.width > image.height
        targets = (800, 1500, 2400) if wide else (480, 900, 1400)
        widths = sorted({min(t, image.width) for t in targets})
        if len(widths) < 2:
            widths = [widths[0] // 2, widths[0]]
        for w in widths:
            size = (w, round(image.height * w / image.width))
            quality = 74 if w > 1000 else 78
            image.resize(size, Image.LANCZOS).save(f"{OUT}/{key}-{w}.webp", quality=quality, method=6)
        tone = "#%02x%02x%02x" % image.resize((1, 1), Image.BOX).getpixel((0, 0))
        manifest[key] = dict(w=image.width, h=image.height, widths=widths, focus=list(focus), tone=tone, alt=alt)

    with open("src/data/images.ts", "w") as file:
        file.write("// Generated by scripts/build_images.py. Edit that file, not this one.\n")
        file.write("export interface ImageMeta {\n  w: number;\n  h: number;\n  widths: number[];\n")
        file.write("  /** Focal point in percent, used as object-position. */\n  focus: [number, number];\n")
        file.write("  /** Average colour, shown while the photograph loads. */\n  tone: string;\n  alt: string;\n}\n\n")
        body = ",\n".join(f"  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}" for k, v in manifest.items())
        file.write(f"const manifest = {{\n{body},\n}};\n\n")
        file.write("export type ImageKey = keyof typeof manifest;\n")
        file.write("export const images = manifest as unknown as Record<ImageKey, ImageMeta>;\n")


if __name__ == "__main__":
    main()
