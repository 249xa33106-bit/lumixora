from PIL import Image
import numpy as np

im = Image.open("public/lumixora_logo_icon.png")
arr = np.array(im)
print("Channels:", arr.shape)
print("Min/Max Alpha:", np.min(arr[:, :, 3]), np.max(arr[:, :, 3]))
print("Average RGB of non-transparent:", np.mean(arr[arr[:, :, 3] > 50, :3], axis=0))

# Crop bounding box of content
alpha = arr[:, :, 3]
nz = np.where(alpha > 20)
if len(nz[0]) > 0:
    min_y, max_y = np.min(nz[0]), np.max(nz[0])
    min_x, max_x = np.min(nz[1]), np.max(nz[1])
    print(f"Bounding box: Y=[{min_y}, {max_y}] ({max_y - min_y + 1}px), X=[{min_x}, {max_x}] ({max_x - min_x + 1}px)")
