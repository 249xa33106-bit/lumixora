from PIL import Image
import numpy as np

p = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793670560966_510ce826.png"
im = Image.open(p)
arr = np.array(im)
h, w = arr.shape[:2]

# Check luminance or max channel across vertical profile to see where emblem and text are
lum = 0.299*arr[:,:,0] + 0.587*arr[:,:,1] + 0.114*arr[:,:,2]
col_lum = np.max(lum, axis=0)
row_lum = np.max(lum, axis=1)

print("Width:", w, "Height:", h)
print("Columns with high brightness (> 100):")
bright_cols = np.where(col_lum > 100)[0]
print(f"Start col: {bright_cols[0]}, End col: {bright_cols[-1]}")

bright_rows = np.where(row_lum > 100)[0]
print(f"Start row: {bright_rows[0]}, End row: {bright_rows[-1]}")
