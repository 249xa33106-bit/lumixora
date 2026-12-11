from PIL import Image

im = Image.open('public/lumina_3d_classroom.jpg')
w, h = im.size # 1024, 576
print(f"Image dimensions: {w}x{h}")

# In 1024x576:
# Where is her head?
# Let's crop candidate boxes around her head and print their coordinates as % of 1024x576:
# x: ~220 to ~320 -> 21.5% to 31.2%
# y: ~120 to ~220 -> 20.8% to 38.2%
head_crop = im.crop((230, 130, 310, 230))
head_crop.save('public/head_exact.jpg')
print("Head exact crop saved. Coordinates: x=(230-310), y=(130-230)")

# Within head (230, 130, 310, 230):
# Eyes are around x: 250-290 (24.4% to 28.3%), y: 165-180 (28.6% to 31.2%)
# Mouth is around x: 260-285 (25.4% to 27.8%), y: 195-212 (33.8% to 36.8%)
# Pointing hand: x: 440-520 (43% to 50.8%), y: 390-480 (67.7% to 83.3%)
print("Facial coordinates mapped!")
