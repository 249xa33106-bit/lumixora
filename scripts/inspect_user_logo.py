from PIL import Image
import numpy as np

src = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793670359702_ea8da3da.png"
im = Image.open(src)
arr = np.array(im)
print(f"media_1793670359702_ea8da3da: shape={arr.shape}")
alpha = arr[:, :, 3]
print("Alpha min/max:", np.min(alpha), np.max(alpha))
# Check content bbox
nz = np.where(alpha > 10)
if len(nz[0]) > 0:
    min_y, max_y = np.min(nz[0]), np.max(nz[0])
    min_x, max_x = np.min(nz[1]), np.max(nz[1])
    print(f"Content bbox: Y=[{min_y}, {max_y}] ({max_y - min_y + 1}px), X=[{min_x}, {max_x}] ({max_x - min_x + 1}px)")

# Check 510ce826
src2 = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793670560966_510ce826.png"
im2 = Image.open(src2)
arr2 = np.array(im2)
print(f"media_1793670560966_510ce826: shape={arr2.shape}")
nz2 = np.where(arr2[:, :, 3] > 10)
if len(nz2[0]) > 0:
    min_y, max_y = np.min(nz2[0]), np.max(nz2[0])
    min_x, max_x = np.min(nz2[1]), np.max(nz2[1])
    print(f"510ce826 Content bbox: Y=[{min_y}, {max_y}] ({max_y - min_y + 1}px), X=[{min_x}, {max_x}] ({max_x - min_x + 1}px)")
