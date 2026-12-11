from PIL import Image
import numpy as np

im = Image.open("scripts/wide_emblem.png")
arr = np.array(im)
# Find actual content:
# Gold has R > 80, G > 50, or B > 30
# Background has max RGB < 45
mask = np.max(arr[:, :, :3], axis=2) > 45
nz = np.where(mask)
min_y, max_y = np.min(nz[0]), np.max(nz[0])
min_x, max_x = np.min(nz[1]), np.max(nz[1])
print(f"Bbox inside wide_emblem: Y=[{min_y}, {max_y}] ({max_y - min_y + 1}px), X=[{min_x}, {max_x}] ({max_x - min_x + 1}px)")

emblem = im.crop((min_x, min_y, max_x + 1, max_y + 1))
emblem.save("scripts/perfect_tight_emblem.png")
print("Saved scripts/perfect_tight_emblem.png with size", emblem.size)
