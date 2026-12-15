"""生成 6 个原创潮玩角色的占位 SVG。

角色都是程序画的，不含任何第三方素材；设计定稿后，直接用真实产品图替换 assets 里的文件即可。
运行：python tools/make_toys.py
"""
import math
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
os.makedirs(ASSETS, exist_ok=True)

INK = "#332B33"


def star_path(cx, cy, ro, ri, points=5, rotate=-90):
    coords = []
    for i in range(points * 2):
        radius = ro if i % 2 == 0 else ri
        angle = math.radians(rotate) + i * math.pi / points
        coords.append(f"{cx + radius * math.cos(angle):.1f} {cy + radius * math.sin(angle):.1f}")
    return "M" + " L".join(coords) + " Z"


def sparkle(cx, cy, size, color, opacity=1):
    return (
        f'<path d="M{cx} {cy - size} Q{cx + size * 0.16} {cy - size * 0.16} {cx + size} {cy} '
        f'Q{cx + size * 0.16} {cy + size * 0.16} {cx} {cy + size} '
        f'Q{cx - size * 0.16} {cy + size * 0.16} {cx - size} {cy} '
        f'Q{cx - size * 0.16} {cy - size * 0.16} {cx} {cy - size} Z" '
        f'fill="{color}" opacity="{opacity}"/>'
    )


def eye(cx, cy, style):
    if style == "wink" and cx > 210:
        return (
            f'<path d="M{cx - 14} {cy} Q{cx} {cy + 10} {cx + 14} {cy}" fill="none" '
            f'stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
        )
    parts = [
        f'<circle cx="{cx}" cy="{cy}" r="14" fill="{INK}"/>',
        f'<circle cx="{cx - 4.5}" cy="{cy - 5}" r="5" fill="#fff"/>',
        f'<circle cx="{cx + 5}" cy="{cy + 5}" r="2.6" fill="#fff" opacity=".9"/>',
    ]
    if style == "sparkle":
        parts.append(f'<circle cx="{cx - 3}" cy="{cy + 8}" r="1.9" fill="#fff" opacity=".85"/>')
    return "".join(parts)


def mouth(kind):
    if kind == "open":
        return (
            '<ellipse cx="210" cy="207" rx="13" ry="10" fill="#3B2E34"/>'
            '<ellipse cx="210" cy="212" rx="7" ry="4" fill="#FF8FA3"/>'
        )
    if kind == "cat":
        return (
            f'<path d="M194 203 Q202 212 210 203 Q218 212 226 203" fill="none" '
            f'stroke="{INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
        )
    return (
        f'<path d="M195 201 Q210 216 225 201" fill="none" stroke="{INK}" '
        f'stroke-width="6.5" stroke-linecap="round"/>'
    )


def character(main, light, dark, accent, cheek, top, eyes="dot", mouth_kind="smile", sparkles=()):
    p = []
    p.append('<ellipse cx="210" cy="394" rx="130" ry="16" fill="#1B1B1B" opacity=".08"/>')
    # 脚
    p.append(f'<ellipse cx="166" cy="374" rx="46" ry="24" fill="{dark}"/>')
    p.append(f'<ellipse cx="254" cy="374" rx="46" ry="24" fill="{dark}"/>')
    p.append(f'<ellipse cx="166" cy="371" rx="30" ry="12" fill="{light}" opacity=".5"/>')
    p.append(f'<ellipse cx="254" cy="371" rx="30" ry="12" fill="{light}" opacity=".5"/>')
    # 手臂
    p.append(f'<g transform="rotate(20 104 286)"><ellipse cx="104" cy="286" rx="25" ry="58" fill="{main}"/></g>')
    p.append(f'<g transform="rotate(-20 316 286)"><ellipse cx="316" cy="286" rx="25" ry="58" fill="{main}"/></g>')
    # 身体
    p.append(f'<rect x="122" y="210" width="176" height="175" rx="88" fill="{main}"/>')
    p.append(f'<ellipse cx="210" cy="304" rx="64" ry="62" fill="{light}"/>')
    p.append('<ellipse cx="164" cy="286" rx="16" ry="26" fill="#fff" opacity=".16" transform="rotate(20 164 286)"/>')
    p.append(f'<ellipse cx="210" cy="246" rx="92" ry="22" fill="{dark}" opacity=".22"/>')
    # 兔耳画在头后面
    if top == "bunny":
        p.append(
            f'<g transform="rotate(-12 154 74)"><ellipse cx="154" cy="66" rx="34" ry="94" fill="{main}"/>'
            f'<ellipse cx="154" cy="74" rx="17" ry="66" fill="{accent}"/></g>'
        )
        p.append(
            f'<g transform="rotate(12 266 74)"><ellipse cx="266" cy="66" rx="34" ry="94" fill="{main}"/>'
            f'<ellipse cx="266" cy="74" rx="17" ry="66" fill="{accent}"/></g>'
        )
    # 头
    p.append(f'<circle cx="210" cy="158" r="106" fill="{main}"/>')
    p.append('<ellipse cx="158" cy="96" rx="32" ry="15" fill="#fff" opacity=".3" transform="rotate(-32 158 96)"/>')
    # 头顶装饰
    if top == "cloud":
        p.append('<g fill="#FFFFFF">')
        for cx, cy, r in [(146, 66, 40), (196, 46, 50), (250, 54, 44), (292, 82, 35), (116, 92, 30), (320, 106, 25)]:
            p.append(f'<circle cx="{cx}" cy="{cy}" r="{r}"/>')
        p.append("</g>")
        p.append('<g fill="#EAF7FF" opacity=".9">')
        for cx, cy, r in [(150, 88, 26), (200, 72, 30), (250, 78, 26)]:
            p.append(f'<circle cx="{cx}" cy="{cy}" r="{r}"/>')
        p.append("</g>")
        p.append(f'<path d="{star_path(330, 48, 19, 8)}" fill="{accent}"/>')
    elif top == "strawberry":
        p.append('<rect x="205" y="14" width="10" height="42" rx="5" fill="#3F9E68"/>')
        p.append(
            '<g fill="#6FCF97"><ellipse cx="166" cy="62" rx="38" ry="18" transform="rotate(-28 166 62)"/>'
            '<ellipse cx="254" cy="62" rx="38" ry="18" transform="rotate(28 254 62)"/></g>'
        )
        p.append('<ellipse cx="210" cy="46" rx="34" ry="18" fill="#59C484"/>')
        p.append(
            '<circle cx="184" cy="74" r="4" fill="#3F9E68"/><circle cx="210" cy="64" r="4" fill="#3F9E68"/>'
            '<circle cx="236" cy="74" r="4" fill="#3F9E68"/>'
        )
    elif top == "sprout":
        p.append('<path d="M210 62 C210 46 210 38 210 24" fill="none" stroke="#7FA33A" stroke-width="9" stroke-linecap="round"/>')
        p.append('<ellipse cx="174" cy="30" rx="34" ry="15" fill="#9CD65B" transform="rotate(-28 174 30)"/>')
        p.append('<ellipse cx="246" cy="22" rx="34" ry="15" fill="#8BC94B" transform="rotate(28 246 22)"/>')
    elif top == "bow":
        p.append(
            '<g transform="rotate(-16 130 84)"><ellipse cx="104" cy="84" rx="38" ry="24" fill="#FF9EC4"/>'
            '<ellipse cx="156" cy="84" rx="38" ry="24" fill="#FF9EC4"/>'
            '<circle cx="130" cy="84" r="17" fill="#FFB7D4"/>'
            '<ellipse cx="100" cy="78" rx="13" ry="6" fill="#fff" opacity=".35"/></g>'
        )
    elif top == "star":
        p.append(f'<path d="{star_path(210, 34, 38, 17)}" fill="{accent}"/>')
        p.append('<circle cx="210" cy="34" r="7" fill="#fff" opacity=".55"/>')
    # 脸
    p.append(eye(174, 164, eyes))
    p.append(eye(246, 164, eyes))
    p.append(f'<ellipse cx="140" cy="196" rx="19" ry="10" fill="{cheek}" opacity=".55"/>')
    p.append(f'<ellipse cx="280" cy="196" rx="19" ry="10" fill="{cheek}" opacity=".55"/>')
    p.append(mouth(mouth_kind))
    for sx, sy, ss, sc in sparkles:
        p.append(sparkle(sx, sy, ss, sc))
    return (
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 420 420' role='img' aria-label='原创潮玩角色'>\n"
        + "\n".join(p)
        + "\n</svg>\n"
    )


TOYS = [
    (
        "toy-1",
        dict(
            main="#A9DDF7", light="#E8F7FF", dark="#79BDE6", accent="#FFD75E", cheek="#FF9FB5",
            top="cloud", eyes="dot", mouth_kind="smile",
            sparkles=[(56, 150, 16, "#FFD75E"), (360, 300, 12, "#FFFFFF"), (70, 320, 10, "#9BD7FF")],
        ),
    ),
    (
        "toy-2",
        dict(
            main="#FF9DBF", light="#FFE1EC", dark="#F26E9F", accent="#FFD75E", cheek="#FF6F96",
            top="strawberry", eyes="sparkle", mouth_kind="open",
            sparkles=[(52, 120, 14, "#FFD75E"), (360, 90, 12, "#FFFFFF"), (368, 330, 14, "#FF9DBF")],
        ),
    ),
    (
        "toy-3",
        dict(
            main="#FFE066", light="#FFF4C2", dark="#F2C230", accent="#FFD75E", cheek="#FF9C7A",
            top="sprout", eyes="wink", mouth_kind="cat",
            sparkles=[(50, 210, 14, "#FFFFFF"), (360, 120, 12, "#FFD75E"), (340, 340, 10, "#FFE066")],
        ),
    ),
    (
        "toy-4",
        dict(
            main="#8FE8D2", light="#DFFBF4", dark="#57CBB2", accent="#FFD75E", cheek="#FF9EC4",
            top="bow", eyes="sparkle", mouth_kind="smile",
            sparkles=[(60, 300, 14, "#FFFFFF"), (362, 200, 12, "#FF9EC4"), (48, 110, 10, "#FFD75E")],
        ),
    ),
    (
        "toy-5",
        dict(
            main="#B9A0FF", light="#ECE4FF", dark="#8D6FEF", accent="#FFD75E", cheek="#FF8FB8",
            top="star", eyes="sparkle", mouth_kind="open",
            sparkles=[(52, 150, 14, "#FFD75E"), (360, 90, 12, "#FFFFFF"), (350, 330, 12, "#B9A0FF")],
        ),
    ),
    (
        "toy-6",
        dict(
            main="#FFEBD6", light="#FFF9F0", dark="#EBCDA8", accent="#FFB7D4", cheek="#FF9EB5",
            top="bunny", eyes="dot", mouth_kind="cat",
            sparkles=[(60, 250, 12, "#FFD75E"), (360, 160, 12, "#FF9EB5"), (82, 120, 10, "#FFFFFF")],
        ),
    ),
]


def main():
    for name, params in TOYS:
        path = os.path.join(ASSETS, f"{name}.svg")
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(character(**params))
        print("wrote", path)


if __name__ == "__main__":
    main()
