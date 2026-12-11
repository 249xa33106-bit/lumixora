from PIL import Image
import numpy as np

p = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793670359702_ea8da3da.png"
im = Image.open(p)
arr = np.array(im)

# Find pixels that are NOT white/light background
# Background is around [250, 251, 255]
dark_mask = np.mean(arr[:, :, :3], axis=2) < 230
nz = np.where(dark_mask)
if len(nz[0]) > 0:
    min_y, max_y = np.min(nz[0]), np.max(nz[0])
    min_x, max_x = np.min(nz[1]), np.max(nz[1])
    print(f"Non-white content box: Y=[{min_y}, {max_y}] (h={max_y-min_y+1}), X=[{min_x}, {max_x}] (w={max_x-min_x+1})")
    # Crop this region
    cropped = im.crop((min_x, min_y, max_x + 1, max_y + 1))
    cropped.save("scripts/ea8_cropped.png")
    print("Saved scripts/ea8_cropped.png")
