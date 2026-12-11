import numpy as np
from PIL import Image, ImageFilter, ImageEnhance

# Open base icon
src = Image.open('public/lumixora_logo_icon.png').convert('RGBA')
w, h = src.size

# Separate alpha
r, g, b, a = src.split()
arr_r = np.array(r, dtype=np.float32)
arr_g = np.array(g, dtype=np.float32)
arr_b = np.array(b, dtype=np.float32)
arr_a = np.array(a, dtype=np.float32) / 255.0

# 1. Boost color vibrancy & contrast for a vivid, ultra-premium 3D glass look
# Vibrant cyan/teal + electric violet cosmic palette with specular highlights
# Boost brightness and saturation
enhanced_rgb = Image.merge('RGB', (r, g, b))
enhancer_color = ImageEnhance.Color(enhanced_rgb)
enhanced_rgb = enhancer_color.enhance(1.4)
enhancer_contrast = ImageEnhance.Contrast(enhanced_rgb)
enhanced_rgb = enhancer_contrast.enhance(1.25)
enhancer_sharp = ImageEnhance.Sharpness(enhanced_rgb)
enhanced_rgb = enhancer_sharp.enhance(1.5)

er, eg, eb = enhanced_rgb.split()
er_arr = np.array(er, dtype=np.float32)
eg_arr = np.array(eg, dtype=np.float32)
eb_arr = np.array(eb, dtype=np.float32)

# Create 3D bevel / emboss specular highlight from top-left (light source)
# Gradient light: y from 0 to 512, x from 0 to 512
y_coords, x_coords = np.mgrid[0:h, 0:w].astype(np.float32)
light_grad = 1.0 - (x_coords * 0.4 + y_coords * 0.6) / 512.0
light_grad = np.clip(light_grad * 0.45 + 0.85, 0.7, 1.4)

# Specular gloss sheen band across top-left diagonal
specular_band = np.exp(-((x_coords * 0.7 + y_coords * 0.5 - 180) ** 2) / (2 * 45**2))
specular_strength = specular_band * 70.0 * arr_a

er_arr = np.clip(er_arr * light_grad + specular_strength * 0.8, 0, 255)
eg_arr = np.clip(eg_arr * light_grad + specular_strength * 0.95, 0, 255)
eb_arr = np.clip(eb_arr * light_grad + specular_strength * 1.0, 0, 255)

# Re-composite enhanced foreground
fg = Image.merge('RGBA', (
    Image.fromarray(er_arr.astype(np.uint8)),
    Image.fromarray(eg_arr.astype(np.uint8)),
    Image.fromarray(eb_arr.astype(np.uint8)),
    Image.fromarray((arr_a * 255).astype(np.uint8))
))

# 2. Generate 3D Drop Shadow (cast down-right)
shadow = Image.new('RGBA', (w, h), (0, 0, 0, 0))
# Offset alpha
shadow_alpha = np.zeros((h, w), dtype=np.float32)
offset_y = 14
offset_x = 4
shadow_alpha[offset_y:, offset_x:] = arr_a[:-offset_y, :-offset_x] * 180.0
shadow_img = Image.merge('RGBA', (
    Image.fromarray(np.zeros((h, w), dtype=np.uint8)),
    Image.fromarray(np.full((h, w), 10, dtype=np.uint8)),
    Image.fromarray(np.full((h, w), 25, dtype=np.uint8)),
    Image.fromarray(shadow_alpha.astype(np.uint8))
))
shadow_img = shadow_img.filter(ImageFilter.GaussianBlur(12))

# 3. Generate 3D Ambient Neon Glow (Cyan & Electric Indigo)
glow_cyan = Image.new('RGBA', (w, h), (0, 230, 255, 0))
glow_alpha_cyan = (arr_a * 110.0).astype(np.uint8)
glow_cyan.putalpha(Image.fromarray(glow_alpha_cyan))
glow_cyan = glow_cyan.filter(ImageFilter.GaussianBlur(16))

glow_purple = Image.new('RGBA', (w, h), (140, 60, 255, 0))
glow_alpha_purple = (arr_a * 85.0).astype(np.uint8)
glow_purple.putalpha(Image.fromarray(glow_alpha_purple))
glow_purple = glow_purple.filter(ImageFilter.GaussianBlur(24))

# Composite everything in 3D layers
canvas = Image.new('RGBA', (w, h), (0, 0, 0, 0))
canvas.alpha_composite(shadow_img)
canvas.alpha_composite(glow_purple)
canvas.alpha_composite(glow_cyan)
canvas.alpha_composite(fg)

# Save high-res 3D master logo icon
canvas.save('public/lumixora_logo_3d.png', format='PNG')
print('Successfully generated public/lumixora_logo_3d.png with dimensions:', canvas.size)
