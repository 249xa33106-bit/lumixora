import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
import os
import shutil

src_path = r'C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\lumixora_logo_icon_1793711520597.jpg'
img = Image.open(src_path).convert('RGB')
w, h = img.size

arr = np.array(img, dtype=np.float32)

# Calculate luminance / brightness
# Since background is deep obsidian dark ([0..8]), we can extract high-fidelity alpha
# while preserving the luminous cyan & gold glow.
luminance = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
max_rgb = np.maximum(np.maximum(arr[:, :, 0], arr[:, :, 1]), arr[:, :, 2])

# Background threshold with smooth transition
bg_thresh = 15.0
alpha = np.clip((max_rgb - bg_thresh) / (255.0 - bg_thresh) * 1.5, 0.0, 1.0)
# Boost alpha for the core logo so it remains completely solid and punchy
core_mask = max_rgb > 35.0
alpha[core_mask] = np.clip(alpha[core_mask] * 1.6, 0.0, 1.0)
alpha_u8 = (alpha * 255.0).astype(np.uint8)

# Create crisp transparent 3D logo
rgba_arr = np.dstack((arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], alpha_u8)).astype(np.uint8)
transparent_logo = Image.fromarray(rgba_arr, 'RGBA')

# Crop to non-empty bounding box with slight breathing room
bbox = transparent_logo.getbbox()
print("Bounding box:", bbox)
cropped = transparent_logo.crop(bbox)

# Place into square 1024x1024 canvas perfectly centered
max_dim = max(cropped.width, cropped.height)
square_canvas = Image.new('RGBA', (max_dim + 40, max_dim + 40), (0, 0, 0, 0))
offset_x = (square_canvas.width - cropped.width) // 2
offset_y = (square_canvas.height - cropped.height) // 2
square_canvas.paste(cropped, (offset_x, offset_y), cropped)
final_512 = square_canvas.resize((512, 512), Image.Resampling.LANCZOS)

# Enhance contrast and vibrance for ultra-high visibility even in tiny favicons
enhancer_contrast = ImageEnhance.Contrast(final_512)
final_512 = enhancer_contrast.enhance(1.25)
enhancer_sharp = ImageEnhance.Sharpness(final_512)
final_512 = enhancer_sharp.enhance(1.4)

# Save to public directory
final_512.save('public/lumixora_logo_3d.png', format='PNG')
final_512.save('public/favicon.png', format='PNG')
final_512.save('public/lumixora_logo_icon.png', format='PNG')

# Generate sizes for browser tab favicon: 16x16, 32x32, 48x48, 64x64, 180x180
# For micro-sizes (16x16 and 32x32), we add an unsharp boost so the 3D logo pops instantly on Chrome/Firefox tabs!
fav32 = final_512.resize((32, 32), Image.Resampling.LANCZOS)
fav32_sharp = ImageEnhance.Sharpness(fav32).enhance(1.8)
fav32_sharp.save('public/favicon-32x32.png', format='PNG')

fav16 = final_512.resize((16, 16), Image.Resampling.LANCZOS)
fav16_sharp = ImageEnhance.Sharpness(fav16).enhance(2.0)
fav16_sharp.save('public/favicon-16x16.png', format='PNG')

# Save multi-size favicon.ico
final_512.save('public/favicon.ico', format='ICO', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

# Also update favicon.svg with crisp base64
import base64
import io

buf = io.BytesIO()
fav32_sharp.save(buf, format='PNG')
b64_32 = base64.b64encode(buf.getvalue()).decode('utf-8')

buf512 = io.BytesIO()
final_512.save(buf512, format='PNG')
b64_512 = base64.b64encode(buf512.getvalue()).decode('utf-8')

svg_content = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
  <defs>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="1" stdDeviation="4" flood-color="#06b6d4" flood-opacity="0.8"/>
      <feDropShadow dx="0" dy="2" stdDeviation="8" flood-color="#3b82f6" flood-opacity="0.5"/>
    </filter>
  </defs>
  <image href="data:image/png;base64,{b64_512}" width="512" height="512" filter="url(#glow)"/>
</svg>'''

with open('public/favicon.svg', 'w', encoding='utf-8') as f:
    f.write(svg_content)

print("ALL_FAVICONS_GENERATED_SUCCESSFULLY")
