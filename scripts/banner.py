"""
Draws docs/banner-light.svg and docs/banner-dark.svg, the README banner.
Text becomes outlines, because GitHub loads no fonts inside an SVG image.

  pip install fonttools uharfbuzz
  python scripts/banner.py <MonaSans variable .ttf> <IBMPlexMono-Regular.ttf>
"""
import re
import sys
from pathlib import Path

import uharfbuzz as hb

DOCS = Path(__file__).resolve().parent.parent / "docs"
FACES = {k: hb.Face(hb.Blob.from_file_path(p)) for k, p in zip(("sans", "mono"), sys.argv[1:3])}
W, H = 1000, 320
CORAL = "#f2774a"


def text(s, x, y, size, fill, weight=400, face="sans", anchor="start", extra=""):
    font = hb.Font(FACES[face])
    if face == "sans":
        font.set_variations({"wght": weight, "wdth": 100})
    buf = hb.Buffer()
    buf.add_str(s)
    buf.guess_segment_properties()
    hb.shape(font, buf, {"liga": False})
    k = size / FACES[face].upem
    track = -0.012 * size if face == "sans" and size > 18 else 0
    width = sum(p.x_advance * k + track for p in buf.glyph_positions)
    cx = x - (width if anchor == "end" else width / 2 if anchor == "middle" else 0)
    out = []
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        pen = []
        funcs = hb.DrawFuncs()
        at = lambda px, py: f"{cx + (px + pos.x_offset) * k:.1f} {y - (py + pos.y_offset) * k:.1f}"
        funcs.set_move_to_func(lambda a, b, _: pen.append(f"M{at(a, b)}"))
        funcs.set_line_to_func(lambda a, b, _: pen.append(f"L{at(a, b)}"))
        funcs.set_quadratic_to_func(lambda a, b, c, d, _: pen.append(f"Q{at(a, b)} {at(c, d)}"))
        funcs.set_cubic_to_func(lambda a, b, c, d, e, f, _: pen.append(f"C{at(a, b)} {at(c, d)} {at(e, f)}"))
        funcs.set_close_path_func(lambda _: pen.append("Z"))
        font.draw_glyph(info.codepoint, funcs, None)
        out += pen
        cx += pos.x_advance * k + track
    return f'<path fill="{fill}" d="{"".join(out)}"{extra}/>', width


def t(*a, **k):
    return text(*a, **k)[0]


def button(x, y, w, dark, step):
    """Two states on top of each other: outline before the change, solid after."""
    ink, paper, line = ("#fafafa", "#1c1917", "#57534e") if dark else ("#1c1917", "#ffffff", "#d6d3d1")
    label = lambda c: t("Save changes", x + w / 2, y + 14.6, 9.5, c, 560, anchor="middle")
    return (
        f'<rect x="{x + .5}" y="{y + .5}" width="{w - 1}" height="22" rx="5" fill="{paper}" stroke="{line}"/>{label(ink)}'
        f'<g class="on s{step}"><rect x="{x}" y="{y}" width="{w}" height="23" rx="5.5" fill="{ink}"/>{label(paper)}</g>'
    )


def settings(x, y, w, dark, phone=False):
    ink, soft, paper, line = ("#fafafa", "#a8a29e", "#1c1917", "#3a3633") if dark else ("#1c1917", "#78716c", "#ffffff", "#e4e2df")
    h = 200 if phone else 152
    o = [f'<rect x="{x + .5}" y="{y + .5}" width="{w - 1}" height="{h - 1}" rx="3" fill="{paper}" stroke="{line}"/>']
    top = y
    if phone:
        o.append(t("9:41", x + 10, y + 15.5, 8, ink, 650))
        o.append(f'<rect x="{x + w / 2 - 15}" y="{y + 7}" width="30" height="10" rx="5" fill="#000"/>')
        o.append(f'<rect x="{x + w - 23}" y="{y + 9}" width="13" height="6.5" rx="2" fill="{ink}"/>')
        top += 22
    pad = 10 if phone else 14
    o.append(t("Access" if phone else "Production access", x + pad, top + 23, 11.5, ink, 620))
    for i, (label, on) in enumerate((("Approvals" if phone else "Require approvals", 1), ("Audit log", 0))):
        ry = top + 50 + i * 27
        o.append(f'<path d="M{x + pad} {ry - 14.5}H{x + w - pad}" stroke="{line}"/>')
        o.append(t(label, x + pad, ry + 2.5, 9.6, soft, 450))
        sx = x + w - pad - 20
        o.append(f'<rect x="{sx}" y="{ry - 6}" width="20" height="11" rx="5.5" fill="{ink if on else line}"/><circle cx="{sx + (14.5 if on else 5.5)}" cy="{ry - .5}" r="4" fill="{paper}"/>')
    return "".join(o)


def banner(dark):
    bg, ink, soft, dot = ("#161413", "#f6f3ee", "#a8a29e", "#2a2725") if dark else ("#f4f3f1", "#1c1917", "#6b6560", "#dedbd7")
    logo = re.findall(r' d="([^"]+)"', (DOCS / "logo.svg").read_text())
    y = 70
    light, darkx, phone = 394, 628, 862
    code, start = text("<Button variant=", 40, 266, 13, soft, face="mono")
    value = 40 + start
    before = t('"outline">', value, 266, 13, soft, face="mono")
    after, vw = text('"primary"', value, 266, 13, ink, face="mono")
    end = value + text('"primary">', 0, 0, 13, ink, face="mono")[1]
    thread = f"M{end + 8:.0f} 262C{end + 110:.0f} 262 440 196.500 556 196.500C612 196.500 612 252 672 252C732 252 730 196.500 790 196.500C850 196.500 850 244.500 911 244.500"
    stroke = f'fill="none" stroke="{CORAL}" stroke-width="3" stroke-linecap="round"'
    name = lambda s, x: t(s, x, y - 9, 10.5, soft, 480)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="Truecanvas: a design canvas for your real React components. One edit in the code changes the button in the light, dark and phone versions of a page.">
<style>
.on,.thread{{animation:9s cubic-bezier(.65,0,.35,1) infinite}}
.thread{{stroke-dasharray:1;animation-name:draw}}
.s0{{animation-name:s0}}.s1{{animation-name:s1}}.s2{{animation-name:s2}}.s3{{animation-name:s3}}
.off{{opacity:0;animation:off 9s infinite}}
@keyframes draw{{0%,14%{{stroke-dashoffset:1;opacity:1}}44%,88%{{stroke-dashoffset:0;opacity:1}}94%{{stroke-dashoffset:0;opacity:0}}94.1%,100%{{stroke-dashoffset:1;opacity:0}}}}
@keyframes off{{0%,10%,97%,100%{{opacity:1}}13%,94%{{opacity:0}}}}
@keyframes s0{{0%,10%,97%,100%{{opacity:0}}13%,94%{{opacity:1}}}}
@keyframes s1{{0%,26%,97%,100%{{opacity:0}}29%,94%{{opacity:1}}}}
@keyframes s2{{0%,33%,97%,100%{{opacity:0}}36%,94%{{opacity:1}}}}
@keyframes s3{{0%,40%,97%,100%{{opacity:0}}43%,94%{{opacity:1}}}}
@media (prefers-reduced-motion:reduce){{.on,.thread,.off{{animation:none}}}}
</style>
<defs><pattern id="d" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r=".8" fill="{dot}"/></pattern><clipPath id="r"><rect width="{W}" height="{H}" rx="12"/></clipPath></defs>
<g clip-path="url(#r)"><rect width="{W}" height="{H}" fill="{bg}"/><rect x="362" width="638" height="{H}" fill="url(#d)"/></g>
<g transform="translate(40 52) scale(.148)" stroke-width="3" stroke-linejoin="round"><path fill="{ink}" stroke="{ink}" d="{logo[0]}"/><path fill="{CORAL}" stroke="{CORAL}" d="{logo[1]}"/></g>
{t("Truecanvas", 89, 79.5, 25, ink, 640)}
{t("A design canvas for your", 40, 136, 23, ink, 520)}{t("real React components.", 40, 165, 23, ink, 520)}
{t("Your agent edits the code, and every", 40, 199, 14, soft, 440)}{t("version of the page follows.", 40, 219, 14, soft, 440)}
{code}<g class="off">{before}</g><g class="on s0"><path d="M{value:.1f} 271.500h{vw:.1f}" stroke="{CORAL}" stroke-width="2"/>{after}{t(">", value + vw, 266, 13, soft, face="mono")}</g>
{name("Settings", light)}{name("Settings dark", darkx)}{name("iPhone 16", phone)}
{settings(light, y, 210, False)}{settings(phone, y, 98, False, True)}
<path class="thread" pathLength="1" {stroke} d="{thread}"/>
{button(514, 185, 76, False, 1)}{button(872, 233, 78, False, 3)}
{settings(darkx, y, 210, True)}{button(748, 185, 76, True, 2)}
</svg>
'''


for mode in ("light", "dark"):
    (DOCS / f"banner-{mode}.svg").write_text(banner(mode == "dark"))
