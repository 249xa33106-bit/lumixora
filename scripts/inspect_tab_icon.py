from PIL import Image
import numpy as np

# Let's inspect the first upload: media_1793670315131_9f1f9878.png
# The user's screenshot was the browser tab:
# It showed: [Icon] Lumixora - Connecting the Future [x]
# And the user said: "HERE I WANT CLEAR LOGO IT IS NOT VISIBLE"
# Look at the icon in the browser tab:
tab_img = Image.open(r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793670315131_9f1f9878.png")
print("Tab image size:", tab_img.size)

# The icon is around (20, 15) to (45, 40)
icon_crop = tab_img.crop((15, 10, 50, 45))
icon_crop.save("scripts/tab_icon_crop.png")
print("Saved scripts/tab_icon_crop.png")
