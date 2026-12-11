from PIL import Image
import numpy as np

p = "scripts/test_emblem_320.png"
im = Image.open(p)
arr = np.array(im)
print(f"Emblem crop size: {im.size}")

# Check content bbox inside test_emblem_320
mask = np.max(arr[:, :, :3], axis=2) > 40
nz = np.where(mask)
if len(nz[0]) > 0:
    min_y, max_y = np.min(nz[0]), np.max(nz[0])
    min_x, max_x = np.min(nz[1]), np.max(nz[1])
    print(f"Tight emblem bbox: Y=[{min_y}, {max_y}] ({max_y - min_y + 1}px), X=[{min_x}, {max_x}] ({max_x - min_x + 1}px)")
    tight = im.crop((min_x, min_y, max_x + 1, max_y + 1))
    tight.save("scripts/tight_emblem.png")
    print("Saved scripts/tight_emblem.png")
