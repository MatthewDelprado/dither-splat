#!/usr/bin/env python3
"""
extract_depth.py — Extract RGB image and depth map from an iPhone Portrait Mode HEIC file.

Usage:
    python tools/extract_depth.py path/to/portrait.heic

Output:
    <name>_rgb.png   — full-resolution colour image
    <name>_depth.png — depth map resized to match RGB, normalised to 0–255 greyscale

Requirements:
    pip install pillow pillow-heif numpy
"""

import sys
import os
import numpy as np
from PIL import Image
from pillow_heif import register_heif_opener

register_heif_opener()


def extract(heic_path: str) -> None:
    if not os.path.isfile(heic_path):
        print(f"Error: file not found — {heic_path}")
        sys.exit(1)

    base = os.path.splitext(heic_path)[0]
    rgb_out   = base + "_rgb.png"
    depth_out = base + "_depth.png"

    print(f"Opening {heic_path} …")
    img = Image.open(heic_path)

    # Save RGB
    rgb = img.convert("RGB")
    rgb.save(rgb_out)
    print(f"  saved RGB  → {rgb_out}  ({rgb.width}×{rgb.height})")

    # Extract depth auxiliary image
    depth_images = img.info.get("depth_images")
    if not depth_images:
        print("  No depth map found in this file.")
        print("  Make sure you shot in Portrait Mode and exported the original HEIC.")
        sys.exit(1)

    raw_depth = depth_images[0].to_pillow()

    # Convert to float array and normalise to 0–255
    arr = np.array(raw_depth, dtype=np.float32)
    arr_min, arr_max = arr.min(), arr.max()
    if arr_max > arr_min:
        arr = (arr - arr_min) / (arr_max - arr_min) * 255.0
    else:
        arr = np.zeros_like(arr)

    # iPhone depth maps: closer objects have LOWER disparity values —
    # invert so that bright = close (more intuitive for parallax)
    arr = 255.0 - arr

    depth_img = Image.fromarray(arr.astype(np.uint8), mode="L")

    # Resize to match RGB
    depth_img = depth_img.resize((rgb.width, rgb.height), Image.BILINEAR)
    depth_img.save(depth_out)
    print(f"  saved depth → {depth_out}  ({depth_img.width}×{depth_img.height})")
    print("Done.")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(0)
    extract(sys.argv[1])
