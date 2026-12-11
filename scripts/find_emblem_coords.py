from PIL import Image
import numpy as np

p = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793504341547_c5770f32.png"
im = Image.open(p)
arr = np.array(im)
h, w = arr.shape[:2]

# Let's inspect where the emblem (cap + book + play button) is:
# Background is dark silk (RGB around [0-25, 0-25, 0-25])
# The gold/chrome emblem has bright pixels (e.g. RGB > 60)
mask = np.max(arr[:, :, :3], axis=2) > 60
nz = np.where(mask)
print(f"Total bright pixels: {len(nz[0])}")
print(f"Bright rows: min={np.min(nz[0])}, max={np.max(nz[0])}")
print(f"Bright cols: min={np.min(nz[1])}, max={np.max(nz[1])}")

# Let's find vertical split between the emblem and the word "LUMIXORA":
# Look at row-by-row count of bright pixels:
row_counts = np.sum(mask, axis=1)
for r in range(50, h, 20):
    print(f"Row {r}: {row_counts[r]} bright px")
