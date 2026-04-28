#!/usr/bin/env python3
"""Generates 16x16 pixel art PNG textures for each backpack tier."""
import struct
import zlib
import os

def make_png(pixels):
    """Create a 16x16 RGBA PNG from a flat list of (r,g,b,a) tuples."""
    def chunk(tag, data):
        c = tag + data
        return struct.pack('>I', len(data)) + c + struct.pack('>I', zlib.crc32(c) & 0xffffffff)

    sig = b'\x89PNG\r\n\x1a\n'
    ihdr_data = struct.pack('>IIBBBBB', 16, 16, 8, 6, 0, 0, 0)
    ihdr = chunk(b'IHDR', ihdr_data)

    raw = bytearray()
    for row in range(16):
        raw.append(0)  # filter type None
        for col in range(16):
            r, g, b, a = pixels[row * 16 + col]
            raw += bytes([r, g, b, a])

    idat = chunk(b'IDAT', zlib.compress(bytes(raw)))
    iend = chunk(b'IEND', b'')
    return sig + ihdr + idat + iend

T = (0, 0, 0, 0)  # transparent

def backpack_pixels(body, strap, outline, buckle):
    """Build 16x16 backpack sprite.
    Layout: top flap rows 1-3, main body rows 4-14, bottom strap row 14."""
    b = body
    s = strap
    o = outline
    k = buckle
    grid = [
        [T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T],  # 0
        [T, T, T, T, o, o, o, o, o, o, o, o, T, T, T, T],  # 1 flap top
        [T, T, T, o, s, s, s, s, s, s, s, s, o, T, T, T],  # 2 flap
        [T, T, o, s, s, s, s, s, s, s, s, s, s, o, T, T],  # 3 flap bottom
        [T, T, o, o, o, o, o, o, o, o, o, o, o, o, T, T],  # 4 body top edge
        [T, T, o, b, b, b, b, b, b, b, b, b, b, o, T, T],  # 5
        [T, T, o, b, k, b, b, b, b, b, b, k, b, o, T, T],  # 6 buckles
        [T, T, o, b, b, b, b, b, b, b, b, b, b, o, T, T],  # 7
        [T, T, o, b, b, b, b, b, b, b, b, b, b, o, T, T],  # 8
        [T, T, o, b, b, b, b, b, b, b, b, b, b, o, T, T],  # 9
        [T, T, o, b, b, b, b, b, b, b, b, b, b, o, T, T],  # 10
        [T, T, o, b, b, b, b, b, b, b, b, b, b, o, T, T],  # 11
        [T, T, o, b, b, b, b, b, b, b, b, b, b, o, T, T],  # 12
        [T, T, o, b, b, b, b, b, b, b, b, b, b, o, T, T],  # 13
        [T, T, o, o, o, o, o, o, o, o, o, o, o, o, T, T],  # 14 body bottom
        [T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T],  # 15
    ]
    return [px for row in grid for px in row]

TIERS = {
    "leather":   dict(body=(139, 90, 43, 255),  strap=(101, 60, 25, 255),  outline=(60, 35, 10, 255),  buckle=(200, 170, 50, 255)),
    "copper":    dict(body=(184, 115, 51, 255),  strap=(139, 78, 20, 255),  outline=(85, 45, 8, 255),   buckle=(220, 140, 60, 255)),
    "iron":      dict(body=(192, 192, 192, 255), strap=(150, 150, 150, 255), outline=(90, 90, 90, 255),  buckle=(230, 230, 230, 255)),
    "gold":      dict(body=(255, 215, 0, 255),   strap=(210, 165, 0, 255),  outline=(130, 100, 0, 255), buckle=(255, 255, 200, 255)),
    "diamond":   dict(body=(64, 224, 208, 255),  strap=(32, 180, 165, 255), outline=(0, 100, 90, 255),  buckle=(200, 255, 250, 255)),
    "netherite": dict(body=(68, 64, 74, 255),    strap=(45, 42, 50, 255),   outline=(25, 23, 28, 255),  buckle=(120, 115, 130, 255)),
}

out_dir = os.path.join(
    os.path.dirname(__file__),
    "src", "main", "resources", "assets", "backpackmod", "textures", "item"
)
os.makedirs(out_dir, exist_ok=True)

for name, colors in TIERS.items():
    pixels = backpack_pixels(**colors)
    png_bytes = make_png(pixels)
    path = os.path.join(out_dir, f"{name}_backpack.png")
    with open(path, "wb") as f:
        f.write(png_bytes)
    print(f"Written: {path}")

print("Done.")
