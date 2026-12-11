import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
import base64
import io

# Load original logo
img = Image.open('public/lumixora_logo_cleaned.png').convert('RGB')
arr = np.array(img, dtype=np.float32)

# Background color in the original asset is [1, 1, 13]
bg_color = np.array([1.0, 1.0, 13.0], dtype=np.float32)
dist = np.sqrt(np.sum((arr - bg_color) ** 2, axis=2))

# Isolate emblem cleanly
alpha = np.clip((dist - 12.0) / 20.0, 0.0, 1.0)
alpha[dist > 28.0] = 1.0
alpha_u8 = (alpha * 255.0).astype(np.uint8)

emblem_rgba = Image.fromarray(np.dstack((arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], alpha_u8)).astype(np.uint8), 'RGBA')
bbox = emblem_rgba.getbbox()
cropped = emblem_rgba.crop(bbox)

# Vibrant color & contrast enhancement
rgb = Image.fromarray(np.array(cropped)[:, :, :3].astype(np.uint8), 'RGB')
enh_color = ImageEnhance.Color(rgb).enhance(1.4)
enh_contrast = ImageEnhance.Contrast(enh_color).enhance(1.4)
enh_sharp = ImageEnhance.Sharpness(enh_contrast).enhance(1.5)

cr_arr = np.array(cropped)
cropped_enhanced = Image.fromarray(np.dstack((
    np.array(enh_sharp),
    cr_arr[:, :, 3]
)).astype(np.uint8), 'RGBA')

# Fit into square 512x512
dim = max(cropped_enhanced.width, cropped_enhanced.height)
pad = int(dim * 0.06)
sq_dim = dim + pad * 2
canvas = Image.new('RGBA', (sq_dim, sq_dim), (0, 0, 0, 0))
offset_x = (sq_dim - cropped_enhanced.width) // 2
offset_y = (sq_dim - cropped_enhanced.height) // 2
canvas.paste(cropped_enhanced, (offset_x, offset_y), cropped_enhanced)

# 1. Transparent version
logo_transparent = canvas.resize((512, 512), Image.Resampling.LANCZOS)
logo_transparent.save('public/lumixora_logo_3d.png', format='PNG')
logo_transparent.save('public/lumixora_logo_icon.png', format='PNG')
logo_transparent.save('public/favicon.png', format='PNG')

# 2. High-Contrast Dark Obsidian Badge version for Browser Tab Favicon
# This ensures that even if browser tabs are dark or light, the icon ALWAYS has a distinct glowing badge silhouette and NEVER blends in or looks invisible!
badge_canvas = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
from PIL import ImageDraw
draw = ImageDraw.Draw(badge_canvas)
# Rounded squircle badge with deep space navy background & cyan-purple border
draw.rounded_rectangle([(16, 16), (496, 496)], radius=120, fill=(10, 16, 32, 255), outline=(6, 182, 212, 220), width=14)

# Paste centered emblem inside squircle badge
inner_emblem = canvas.resize((410, 410), Image.Resampling.LANCZOS)
badge_canvas.paste(inner_emblem, (51, 51), inner_emblem)

badge_canvas.save('public/lumixora_badge_3d.png', format='PNG')

# Favicon sizes: 32x32 and 16x16 generated from high-visibility badge
fav32 = badge_canvas.resize((32, 32), Image.Resampling.LANCZOS)
fav32_sharp = ImageEnhance.Sharpness(fav32).enhance(1.8)
fav32_sharp.save('public/favicon-32x32.png', format='PNG')

fav16 = badge_canvas.resize((16, 16), Image.Resampling.LANCZOS)
fav16_sharp = ImageEnhance.Sharpness(fav16).enhance(2.0)
fav16_sharp.save('public/favicon-16x16.png', format='PNG')

# Multi-resolution ICO with badge icons for instant tab clarity
badge_canvas.save('public/favicon.ico', format='ICO', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

# Vector SVG
buf = io.BytesIO()
fav32_sharp.save(buf, format='PNG')
b64_fav = base64.b64encode(buf.getvalue()).decode('utf-8')

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
  <image href="data:image/png;base64,{b64_fav}" width="32" height="32"/>
</svg>'''
with open('public/favicon.svg', 'w', encoding='utf-8') as f:
    f.write(svg)

print("FAVICON_AND_BADGE_PERFECTED")
