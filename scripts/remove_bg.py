import cv2
import numpy as np
from PIL import Image

src_path = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793523805432_13477fb3.png"
img = Image.open(src_path).convert("RGBA")
arr = np.array(img, dtype=np.float32)
h, w = arr.shape[:2]
rgb = arr[:, :, :3]

# Compute luminance or max intensity
intensity = np.max(rgb, axis=2)

# Start floodFill from all exterior pixels where intensity < 15
# We can create a binary mask of potential background:
# Any pixel reachable from borders where intensity is low.
# Note: The neon ring and founder's hair create a continuous barrier with high intensity (> 25).
# Let's verify barrier continuity at various thresholds (e.g. 15 to 30)

# We can perform morphological flood fill
mask = np.zeros((h + 2, w + 2), dtype=np.uint8)
# Flood fill with cv2
cv_img = (intensity).astype(np.uint8)

# Flood fill from the four corners and borders
bg_mask = np.zeros((h, w), dtype=np.uint8)
# We fill pixels with low intensity (e.g. up to 18)
# In addition, any soft glow (intensity between 0 and 50) at the edge of the neon ring
# can have an alpha proportional to intensity so that the glow transitions smoothly into transparency!

# Let's find connected component of background:
seeds = [(0, 0), (0, w - 1), (h - 1, 0), (h - 1, w - 1),
         (0, w // 2), (h - 1, w // 2), (h // 2, 0), (h // 2, w - 1)]

# Let's run BFS to find exterior background
from collections import deque
visited = np.zeros((h, w), dtype=bool)
q = deque()

# Add all edge pixels that are dark
for x in range(w):
    if intensity[0, x] < 20 and not visited[0, x]:
        visited[0, x] = True
        q.append((0, x))
    if intensity[h - 1, x] < 20 and not visited[h - 1, x]:
        visited[h - 1, x] = True
        q.append((h - 1, x))
for y in range(h):
    if intensity[y, 0] < 20 and not visited[y, 0]:
        visited[y, 0] = True
        q.append((y, 0))
    if intensity[y, w - 1] < 20 and not visited[y, w - 1]:
        visited[y, w - 1] = True
        q.append((y, w - 1))

# Expand with threshold up to 16 for solid background
solid_bg = np.zeros((h, w), dtype=bool)
# We expand BFS:
while q:
    cy, cx = q.popleft()
    solid_bg[cy, cx] = True
    for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
        ny, nx = cy + dy, cx + dx
        if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
            # The background is pitch black (intensity < 10).
            # The neon ring glow starts rising above 15.
            if intensity[ny, nx] <= 12:
                visited[ny, nx] = True
                q.append((ny, nx))

print("Solid black outer background pixels:", np.sum(solid_bg))

# Now, between solid black background and the bright neon ring/hair, there is a soft outer glow.
# In the original graphic, that glow is on pure black.
# On a dark navy or any platform background, we want the glow to be preserved via alpha transparency!
# For any pixel connected to the exterior:
# If intensity is 0, alpha is 0.
# If intensity is between 1 and 40, alpha can smoothly ramp or be unmultiplied from black!
# Notice: If a colored glow pixel has RGB = (r, g, b) on black, its true color with alpha is:
# alpha = max(r, g, b) / 255 (or normalized), and unmultiplied RGB = RGB / alpha!
# This is classic screen/additive alpha compositing:

alpha = np.ones((h, w), dtype=np.float32) * 255.0

# Pixels identified as solid exterior background:
alpha[solid_bg] = 0.0

# Now expand 10 pixels from solid_bg into the glow region to create a silky, smooth transition without halos:
kernel = np.ones((5, 5), np.uint8)
dilated_bg = cv2.dilate(solid_bg.astype(np.uint8), kernel, iterations=3).astype(bool)
glow_zone = dilated_bg & (~solid_bg)

# In the glow zone, calculate alpha smoothly based on luminance:
for y, x in zip(*np.where(glow_zone)):
    v = intensity[y, x]
    if v <= 4:
        alpha[y, x] = 0.0
    elif v < 40:
        # Smooth hermite ramp from 4 to 40
        t = (v - 4) / (40 - 4)
        t = t * t * (3 - 2 * t)
        alpha[y, x] = t * 255.0
        # Brighten color to counteract black premultiplication
        scale = min(255.0 / max(v, 1.0), 1.0 / max(t, 0.05))
        # Keep RGB smooth

# Smooth the alpha channel slightly with a 3x3 gaussian filter only around the transition boundary
alpha_blurred = cv2.GaussianBlur(alpha, (3, 3), 0.8)
# Only apply to edge regions
edge_region = (alpha > 0) & (alpha < 255)
alpha[edge_region] = alpha_blurred[edge_region]

# Combine into RGBA image
result = np.zeros((h, w, 4), dtype=np.uint8)
result[:, :, :3] = np.clip(arr[:, :, :3], 0, 255).astype(np.uint8)
result[:, :, 3] = np.clip(alpha, 0, 255).astype(np.uint8)

out_pil = Image.fromarray(result, "RGBA")
out_path = r"C:\Users\moham\OneDrive\Documents\startup\public\founder.png"
out_pil.save(out_path, "PNG")
out_pil.save(r"C:\Users\moham\OneDrive\Documents\startup\public\founder_sowban.png", "PNG")
print("Saved transparent founder image to public/founder.png and public/founder_sowban.png successfully!")
