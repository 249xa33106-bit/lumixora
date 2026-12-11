from PIL import Image
import numpy as np

img = Image.open(r"C:\Users\moham\OneDrive\Documents\startup\public\founder.png")
arr = np.array(img)
alpha = arr[:, :, 3]

# Check bounding box of non-zero alpha pixels
non_zeros = np.where(alpha > 0)
min_y, max_y = np.min(non_zeros[0]), np.max(non_zeros[0])
min_x, max_x = np.min(non_zeros[1]), np.max(non_zeros[1])

print(f"Content bounding box: Y=[{min_y}, {max_y}], X=[{min_x}, {max_x}]")
print(f"Content size: width={max_x - min_x + 1}, height={max_y - min_y + 1} inside {img.size}")
print(f"Center of content: ({(min_x + max_x) / 2:.1f}, {(min_y + max_y) / 2:.1f}) vs image center (512, 512)")
