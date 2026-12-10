#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Certline 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
SERIF = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjo.ttf"]
MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (243, 240, 234)
CARD = (252, 250, 246)
INK = (17, 24, 32)
DEEP = (61, 36, 54)
DEEP2 = (92, 58, 78)
MUT = (78, 70, 74)
FAINT = (102, 94, 96)
RULE = (214, 205, 192)
SIGNAL = (122, 84, 16)
SIGNAL_SOFT = (244, 233, 210)
OK = (31, 74, 63)
OK_SOFT = (223, 235, 229)

NAME = "Certline"
SUB = "기록물 사본·인증 발급 대장"
HEAD_1 = "그 사본,"
HEAD_2 = "무엇을 증명하는가"
CHIPS = [("12", "표본 청구"), ("8", "판정 신호"), ("32", "대장 항목"), ("0", "전송")]


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(SANS, size)


def serif(size):
    return _font(SERIF, size)


def mono(size):
    return _font(MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Certline">\n'
    '<rect width="64" height="64" rx="13" fill="#3d2436"/>\n'
    '<path d="M20 13h16l8 8v30H20z" fill="none" stroke="#ece0e8" stroke-width="2.6" stroke-linejoin="round"/>\n'
    '<path d="M36 13v8h8" fill="none" stroke="#ece0e8" stroke-width="2.2" stroke-linejoin="round"/>\n'
    '<path d="M26 29h12M26 36h12M26 43h7" stroke="#ece0e8" stroke-width="2" stroke-linecap="round" stroke-opacity="0.8"/>\n'
    '<circle cx="46" cy="46" r="9" fill="#7a5410"/>\n'
    '<path d="M42.6 46l2.4 2.6 4.4-5" stroke="#f4e9d2" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n'
    '</svg>\n'
)


def main() -> int:
    ASSETS.mkdir(parents=True, exist_ok=True)
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")

    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for y in range(0, H, 4):
        d.line([(0, y), (W, y)], fill=(238, 234, 226))
    d.ellipse([-260, -260, 520, 300], fill=(235, 228, 220))
    d.ellipse([840, -180, 1480, 320], fill=(246, 237, 216))

    d.rounded_rectangle([72, 62, 130, 120], radius=13, fill=DEEP)
    d.text((87, 75), "CL", font=sans(26), fill=(236, 224, 232))
    d.text((148, 66), NAME, font=serif(38), fill=DEEP)
    d.text((148, 112), SUB, font=sans(19), fill=FAINT)
    d.text((W - 76, 74), "one copy, one proof", font=mono(17), fill=FAINT, anchor="ra")

    d.text((74, 178), HEAD_1, font=serif(76), fill=INK)
    d.text((74, 274), HEAD_2, font=serif(76), fill=DEEP)

    body = "제37조 네 가지 사유 · 10일 결정 · 연장 10일 · 단가 × 수량 · 원본 대조 · 사본 표시"
    d.text((78, 388), body, font=sans(22), fill=DEEP2)

    d.rounded_rectangle([74, 440, W - 74, 548], radius=14, fill=CARD, outline=RULE, width=1)
    x = 100
    for num, label in CHIPS:
        d.text((x, 456), num, font=serif(38), fill=DEEP)
        d.text((x, 506), label, font=sans(17), fill=FAINT)
        x += 270

    d.rounded_rectangle([W - 330, 452, W - 100, 536], radius=12, fill=SIGNAL_SOFT, outline=(219, 195, 152), width=1)
    d.text((W - 300, 462), "표본 81.2 · B", font=sans(24), fill=SIGNAL)
    d.text((W - 300, 500), "지적 23건 · 전송 0", font=sans(18), fill=MUT)

    d.text((76, 578), "changgi.github.io/certline", font=mono(17), fill=FAINT)
    d.text((W - 76, 578), "MIT · KO/EN · 0 bytes sent", font=mono(17), fill=FAINT, anchor="ra")

    img.save(ROOT / "og.png", optimize=True)

    def icon(size: int, path: pathlib.Path):
        icon_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        di = ImageDraw.Draw(icon_img)
        r = max(2, size // 5)
        di.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=DEEP + (255,))
        w = max(2, size // 26)
        # 문서 윤곽과 접힌 귀퉁이
        di.line([(size * 0.31, size * 0.20), (size * 0.56, size * 0.20), (size * 0.70, size * 0.34),
                 (size * 0.70, size * 0.80), (size * 0.31, size * 0.80), (size * 0.31, size * 0.20)],
                fill=(236, 224, 232, 255), width=w, joint="curve")
        di.line([(size * 0.56, size * 0.20), (size * 0.56, size * 0.34), (size * 0.70, size * 0.34)],
                fill=(236, 224, 232, 220), width=max(1, w // 2))
        lw = max(1, size // 30)
        for y in (0.48, 0.60):
            di.line([(size * 0.40, size * y), (size * 0.61, size * y)], fill=(236, 224, 232, 210), width=lw)
        ci = size * 0.74
        di.ellipse([ci - size * 0.14, ci - size * 0.14, ci + size * 0.10, ci + size * 0.10], fill=SIGNAL + (255,))
        icon_img.save(path)

    icon(512, ASSETS / "icon-512.png")
    icon(192, ASSETS / "icon-192.png")
    icon(180, ASSETS / "apple-touch-icon.png")
    icon(32, ASSETS / "favicon-32.png")
    print("wrote og.png, favicon.svg, icons")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
