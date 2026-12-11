from PIL import Image
import numpy as np

for i in [1, 2, 3]:
    im = Image.open(f"scripts/part{i}.png")
    arr = np.array(im)
    print(f"Part {i}: mean RGB = {np.mean(arr[:,:,:3], axis=(0,1))}")
