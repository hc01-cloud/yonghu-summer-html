from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps, ImageFilter

ROOT = Path("/Users/apple/Desktop/shake/06 运营类/永湖五村联动项目/outputs/yonghu_summer_html/assets")
SRC = Path("/Users/apple/Library/Containers/com.tencent.xinWeChat/Data/Documents/xwechat_files/haijiao007_cf8e/temp/RWTemp/2026-07/9e20f478899dc29eb19741386f9343c8")


def cover_crop(img, target_w, target_h, focus=(0.5, 0.5)):
    src_w, src_h = img.size
    target_ratio = target_w / target_h
    src_ratio = src_w / src_h
    if src_ratio > target_ratio:
        crop_w = int(src_h * target_ratio)
        crop_h = src_h
    else:
        crop_w = src_w
        crop_h = int(src_w / target_ratio)
    fx, fy = focus
    left = int((src_w - crop_w) * fx)
    top = int((src_h - crop_h) * fy)
    left = max(0, min(left, src_w - crop_w))
    top = max(0, min(top, src_h - crop_h))
    return img.crop((left, top, left + crop_w, top + crop_h)).resize((target_w, target_h), Image.Resampling.LANCZOS)


def finish(img, warmth=1.0, saturation=1.08, contrast=1.08, brightness=1.03):
    img = ImageOps.exif_transpose(img).convert("RGB")
    img = ImageOps.autocontrast(img, cutoff=0.6)
    img = ImageEnhance.Color(img).enhance(saturation)
    img = ImageEnhance.Contrast(img).enhance(contrast)
    img = ImageEnhance.Brightness(img).enhance(brightness)
    if warmth != 1.0:
        r, g, b = img.split()
        r = r.point(lambda v: min(255, int(v * warmth)))
        b = b.point(lambda v: max(0, int(v / warmth)))
        img = Image.merge("RGB", (r, g, b))
    return img.filter(ImageFilter.UnsharpMask(radius=1.4, percent=80, threshold=3))


jobs = [
    ("3490e6ab25b8c4cbebb31ce7371dfdee.jpg", "project-hero.jpg", (1800, 1120), (0.46, 0.48), 1.03),
    ("57da76dadc3d0d6ebfc3d9e34d4804a0.jpg", "project-main-rice.jpg", (1400, 900), (0.42, 0.50), 1.02),
    ("3a83e235aebc95391a7bd63045aac541.jpg", "project-station.jpg", (1400, 780), (0.56, 0.48), 1.04),
    ("a7afb9f27e8be053fa46e8ad138a8ac7.jpg", "project-field-hills.jpg", (1400, 780), (0.50, 0.54), 1.01),
    ("b60d9681c42b480959167d11c40f27d6.jpg", "project-rice-water.jpg", (900, 1200), (0.50, 0.50), 1.03),
    ("d5e03c419b6d7ad7accc333e6e11bdbf.jpg", "project-lotus.jpg", (1400, 820), (0.50, 0.52), 1.02),
    ("b022e7894f65fff66bfe9eb53f646eb4.jpg", "project-sky-field.jpg", (1400, 900), (0.52, 0.48), 1.02),
]

ROOT.mkdir(parents=True, exist_ok=True)
for src_name, out_name, size, focus, warmth in jobs:
    img = Image.open(SRC / src_name)
    img = cover_crop(img, size[0], size[1], focus)
    img = finish(img, warmth=warmth)
    img.save(ROOT / out_name, quality=88, optimize=True, progressive=True)
    print(ROOT / out_name)
