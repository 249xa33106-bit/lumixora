from PIL import Image
import numpy as np

p = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793670359702_ea8da3da.png"
im = Image.open(p)
arr = np.array(im)
h, w = arr.shape[:2]

# Let's inspect regions:
# Is the left side white background and right side dark background?
print("Left col 50 mean RGB:", np.mean(arr[:, 50, :3], axis=0))
print("Right col w-50 mean RGB:", np.mean(arr[:, w-50, :3], axis=0))
print("Middle col w//2 mean RGB:", np.mean(arr[:, w//2, :3], axis=0))
