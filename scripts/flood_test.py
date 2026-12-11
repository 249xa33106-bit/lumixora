from PIL import Image
import numpy as np
from collections import deque

src_path = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793523805432_13477fb3.png"
img = Image.open(src_path).convert("RGBA")
arr = np.array(img)
h, w = arr.shape[:2]

# Compute grayscale / max channel for black detection
# Outside background is black (R, G, B <= threshold).
# Let's see the ring and the head.
# A flood-fill from the 4 corners and outer edges with threshold = 12
rgb = arr[:, :, :3]
max_c = np.max(rgb, axis=2)

visited = np.zeros((h, w), dtype=bool)
q = deque()

# Add all 4 boundaries that are dark (max_c <= 12)
for x in range(w):
    if max_c[0, x] <= 12 and not visited[0, x]:
        visited[0, x] = True
        q.append((0, x))
    if max_c[h - 1, x] <= 12 and not visited[h - 1, x]:
        visited[h - 1, x] = True
        q.append((h - 1, x))

for y in range(h):
    if max_c[y, 0] <= 12 and not visited[y, 0]:
        visited[y, 0] = True
        q.append((y, 0))
    if max_c[y, w - 1] <= 12 and not visited[y, w - 1]:
        visited[y, w - 1] = True
        q.append((y, w - 1))

# 4-way BFS flood fill with a smooth cutoff
# If max_c <= 8 it's definitely background. Between 8 and 22 we can antialias or stop at the neon edge.
# Let's inspect where the neon edge starts: the neon ring outer glow has color.
# Notice the ring itself has R, G, B > 30 and saturated blue/magenta colors!
threshold = 12

while q:
    y, x = q.popleft()
    for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
        ny, nx = y + dy, x + dx
        if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
            if max_c[ny, nx] <= threshold:
                visited[ny, nx] = True
                q.append((ny, nx))

print("Total background pixels flooded:", np.sum(visited))
print("Percentage of image:", np.sum(visited) * 100 / (h * w))
