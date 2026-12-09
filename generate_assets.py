#!/usr/bin/env python3
"""Rebuild the checked-in sharing image and icons using ImageMagick 7."""
from pathlib import Path
from subprocess import run

root = Path(__file__).resolve().parent
public = root / "public"
display = root / "node_modules/@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2"
body = root / "node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2"
mono = root / "node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2"


def magick(*args):
    run(["magick", *args], check=True, cwd=public)


magick(
    "-size", "1200x630", "xc:#f6f3eb",
    "-fill", "#ff6c2f", "-draw", "rectangle 582,115 1159,507",
    "-fill", "#1a1917", "-draw", "rectangle 577,110 1154,502",
    "-fill", "#faf8f2", "-draw", "rectangle 579,112 1152,500",
    "(", "prints/root-study.webp", "-resize", "548x366", ")",
    "-geometry", "+592+124", "-compose", "Multiply", "-composite",
    "-font", str(display), "-fill", "#1a1917", "-weight", "900",
    "-pointsize", "31", "-annotate", "+39+51", "mattriley.tools",
    "-draw", "rectangle 40,68 1160,69",
    "-pointsize", "105", "-annotate", "+35+250", "Under",
    "-annotate", "+35+364", "Pressure.",
    "-font", str(body), "-weight", "400",
    "-pointsize", "28", "-annotate", "+40+431", "A print exhibition of software tools",
    "-draw", "rectangle 40,563 1160,564",
    "-font", str(mono), "-weight", "600",
    "-pointsize", "19", "-annotate", "+40+601", "ROOT STUDY   /   DEADWOOD",
    "-strip", "-depth", "8", "og-default.png",
)
magick(
    "-background", "none", "-density", "256", "../src/assets/under-pressure.svg",
    "-resize", "180x180", "-strip", "-depth", "8", "apple-touch-icon.png",
)
magick("apple-touch-icon.png", "-define", "icon:auto-resize=48,32,16", "favicon.ico")
magick(
    "apple-touch-icon.png", "-resize", "32x32", "-strip", "-depth", "8",
    "../src/assets/under-pressure-32.png",
)
