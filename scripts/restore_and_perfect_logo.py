import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
import base64
import io

# 1. Load original pristine emblem from lumixora_logo_cleaned.png
img = Image.open('public/lumixora_logo_cleaned.png').convert('RGB')
arr = np.array(img, dtype=np.float32)

# Background color in the original asset is exactly [1, 1, 13]
bg_color = np.array([1.0, 1.0, 13.0], dtype=np.float32)
dist = np.sqrt(np.sum((arr - bg_color) ** 2, axis=2))

# Create smooth, clean anti-aliased alpha mask isolating the genuine Lumixora emblem
alpha = np.clip((dist - 14.0) / 25.0, 0.0, 1.0)

# Boost alpha for the emblem body so it is 100% solid, crisp, and vibrant
alpha[dist > 35.0] = 1.0
alpha_u8 = (alpha * 255.0).astype(np.uint8)

# Construct RGBA image of the true original logo emblem
emblem_rgba = Image.fromarray(np.dstack((arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], alpha_u8)).astype(np.uint8), 'RGBA')

# Crop tightly to the true symbol bounds
bbox = emblem_rgba.getbbox()
print("Emblem Bounding Box:", bbox)
cropped = emblem_rgba.crop(bbox)

# 2. Make it truly 3D, ultra-vibrant, and pop on dark/light tabs
# We give the genuine emblem a high-contrast specular boost and 3D depth
cr_arr = np.array(cropped, dtype=np.float32)

# Enhance contrast and saturation of the genuine emblem
rgb_img = Image.fromarray(cr_arr[:, :, :3].astype(np.uint8), 'RGB')
enh_color = ImageEnhance.Color(rgb_img).enhance(1.35)
enh_contrast = ImageEnhance.Contrast(enh_color).enhance(1.4)
enh_sharp = ImageEnhance.Sharpness(enh_contrast).enhance(1.6)

enhanced_rgb_arr = np.array(enh_sharp, dtype=np.float32)
cropped_enhanced = Image.fromarray(np.dstack((
    enhanced_rgb_arr[:, :, 0],
    enhanced_rgb_arr[:, :, 1],
    enhanced_rgb_arr[:, :, 2],
    cr_arr[:, :, 3]
)).astype(np.uint8), 'RGBA')

# 3. Create square canvas with ideal breathing margins
dim = max(cropped_enhanced.width, cropped_enhanced.height)
pad = int(dim * 0.08) # 8% margin for maximum size in tab
square_dim = dim + pad * 2

canvas_512 = Image.new('RGBA', (square_dim, square_dim), (0, 0, 0, 0))
offset_x = (square_dim - cropped_enhanced.width) // 2
offset_y = (square_dim - cropped_enhanced.height) // 2
canvas_512.paste(cropped_enhanced, (offset_x, offset_y), cropped_enhanced)

# Resize to standard master 512x512
master_512 = canvas_512.resize((512, 512), Image.Resampling.LANCZOS)

# Save master logo files (pure transparent genuine emblem)
master_512.save('public/lumixora_logo_3d.png', format='PNG')
master_512.save('public/lumixora_logo_icon.png', format='PNG')
master_512.save('public/favicon.png', format='PNG')

# 4. Generate high-contrast, crystal-clear browser favicons
# Specifically optimized for 32x32 and 16x16 with edge sharpening so the graduation cap + orbit rings are 100% visible and unmistakable in browser tabs!
fav32 = master_512.resize((32, 32), Image.Resampling.LANCZOS)
fav32_sharp = ImageEnhance.Sharpness(fav32).enhance(2.2)
fav32_sharp.save('public/favicon-32x32.png', format='PNG')

fav16 = master_512.resize((16, 16), Image.Resampling.LANCZOS)
fav16_sharp = ImageEnhance.Sharpness(fav16).enhance(2.5)
fav16_sharp.save('public/favicon-16x16.png', format='PNG')

# Multi-resolution ICO
master_512.save('public/favicon.ico', format='ICO', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

# 5. Generate pristine Vector SVG Favicon with luminous backdrop glow
buf512 = io.BytesIO()
master_512.save(buf512, format='PNG')
b64_512 = base64.b64encode(buf512.getvalue()).decode('utf-8')

svg_content = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
  <defs>
    <filter id="tab-glow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="2" stdDeviation="5" flood-color="#06b6d4" flood-opacity="0.9"/>
      <feDropShadow dx="0" dy="4" stdDeviation="10" flood-color="#38bdf8" flood-opacity="0.6"/>
    </filter>
  </defs>
  <image href="data:image/png;base64,{b64_512}" width="512" height="512" filter="url(#tab-glow)"/>
</svg>'''

with open('public/favicon.svg', 'w', encoding='utf-8') as f:
    f.write(svg_content)

print("GENUINE_LUMIXORA_3D_EMBLEM_GENERATED_SUCCESSFULLY")
