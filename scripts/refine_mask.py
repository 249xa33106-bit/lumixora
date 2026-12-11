import cv2
import numpy as np
from PIL import Image

src_path = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793523805432_13477fb3.png"
img = Image.open(src_path).convert("RGBA")
arr = np.array(img)
h, w = arr.shape[:2]

# Let's inspect the geometry of the circle and founder head.
# The user wants: "FIT IT PROPERLY AND REMOVE BLACK BACHGROUND"
# Look at the screenshot media_1793525806208_ea8ab966.png:
# In LandingPage, the container is an aspect-ratio box on a dark blue background (#101A35).
# Because founder.png had a rectangular black (0,0,0) background, it created a visible black square box
# sitting awkwardly inside the navy-blue (#101A35) card!
# In addition, the bottom of the black box cut off abruptly.

# To remove the black background cleanly:
# 1. Background pixels outside the illuminated ring and founder's head should have alpha = 0 (transparent).
# 2. To avoid jagged edges around the neon glow, we calculate alpha based on luminance / distance from edge,
#    or feather the mask so the beautiful purple/cyan neon outer glow blends smoothly into the dark navy background!
# 3. For black pixels inside the t-shirt vs outside:
#    Notice the flood fill from the exterior ONLY visits outer pixels, NOT the t-shirt!
#    Why? Because the neon ring and the founder's arms encircle the body, or the ring has bright purple/blue pixels (R,G,B > 50).
#    So a flood fill starting from (0,0) never penetrates into the t-shirt!

# Let's verify whether flood fill penetrates into the shirt:
# Seeds: all 4 outer borders where max(rgb) < 15
rgb = arr[:, :, :3]
luminance = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]

# Outer mask using cv2 floodFill
# Mask size for cv2.floodFill needs to be (h+2, w+2)
# We can find background using grabCut or connected components or thresholded floodFill
gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)

# Threshold for completely black background:
# Let's check max value in outer 5 pixels:
print("Max in outer 5px border:", np.max(gray[np.r_[0:5, h-5:h], :]), np.max(gray[:, np.r_[0:5, w-5:w]]))

# Let's write a script that generates the transparent PNG and inspects it
