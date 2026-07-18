from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path("/Users/apple/Desktop/shake/06 运营类/永湖五村联动项目/outputs/yonghu_summer_html")
BG = ROOT / "assets/yonghu-main-kv-16x9-final-bg.png"
OUT = ROOT / "main_visual/yonghu-main-kv-16x9-title.png"

W, H = 1920, 1080
img = Image.open(BG).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
pix = overlay.load()
for x in range(W):
    t = x / W
    alpha = int(max(0, 238 * (1 - t / 0.52)))
    warm = (248, 239, 211, alpha)
    for y in range(H):
        pix[x, y] = warm
shade = Image.new("RGBA", (W, H), (0, 0, 0, 0))
sp = shade.load()
for y in range(H):
    t = y / H
    alpha = int(52 * max(0, (t - 0.72) / 0.28))
    for x in range(W):
        sp[x, y] = (36, 45, 30, alpha)
img = Image.alpha_composite(img.convert("RGBA"), overlay)
img = Image.alpha_composite(img, shade)

draw = ImageDraw.Draw(img)
font_ping = "/System/Library/Fonts/PingFang.ttc"
font_song = "/System/Library/Fonts/Supplemental/Songti.ttc"
font_heiti = "/System/Library/Fonts/STHeiti Medium.ttc"

title_font = ImageFont.truetype(font_ping, 134)
sub_font = ImageFont.truetype(font_heiti, 39)
kicker_font = ImageFont.truetype(font_heiti, 28)
pill_font = ImageFont.truetype(font_heiti, 22)
meta_font = ImageFont.truetype(font_heiti, 24)
seal_font = ImageFont.truetype(font_song, 25)

def draw_text_shadow(pos, text, font, fill, shadow=(255, 255, 255, 150), offset=(0, 5), spacing=12):
    x, y = pos
    draw.multiline_text((x + offset[0], y + offset[1]), text, font=font, fill=shadow, spacing=spacing)
    draw.multiline_text((x, y), text, font=font, fill=fill, spacing=spacing)

left = 108
top = 108
draw.rounded_rectangle((left, top + 10, left + 72, top + 14), radius=2, fill=(192, 109, 42, 255))
draw.text((left + 94, top), "2026 三季度暑假活动集", font=kicker_font, fill=(192, 109, 42, 255))

seal_x, seal_y = 632, 120
draw.rectangle((seal_x, seal_y, seal_x + 82, seal_y + 82), outline=(186, 79, 43, 220), width=4)
tw = draw.multiline_textbbox((0, 0), "多彩\n永湖", font=seal_font, spacing=2)
draw.multiline_text((seal_x + (82 - (tw[2]-tw[0]))/2, seal_y + 10), "多彩\n永湖", font=seal_font, fill=(186, 79, 43, 230), spacing=2, align="center")

draw_text_shadow((left, top + 72), "凤驰山湖\n自由之境", title_font, fill=(31, 52, 37, 255), spacing=12)
draw.text((left, top + 382), "夏日永湖畅玩季", font=sub_font, fill=(49, 95, 59, 255))

pill_y = top + 468
pill_x = left
for label in ["稻浪寻趣", "山湖竞速", "古堡露营"]:
    bbox = draw.textbbox((0, 0), label, font=pill_font)
    width = bbox[2] - bbox[0] + 44
    draw.rounded_rectangle((pill_x, pill_y, pill_x + width, pill_y + 54), radius=0, fill=(255, 253, 243, 168), outline=(49, 95, 59, 72), width=1)
    draw.text((pill_x + 22, pill_y + 13), label, font=pill_font, fill=(49, 95, 59, 255))
    pill_x += width + 14

meta = "凤鸣驿站 × 上排古堡 × 大坑水库环湖绿道\n以收稻谷体验为主打，串联稻田小火车、凤鸣市集、星空电影与五村在地风物"
draw.multiline_text((110, 905), meta, font=meta_font, fill=(33, 50, 37, 210), spacing=16)

OUT.parent.mkdir(parents=True, exist_ok=True)
img.convert("RGB").save(OUT, quality=94, optimize=True)
print(OUT)
