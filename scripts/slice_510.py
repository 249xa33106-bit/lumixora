from PIL import Image

p = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793670560966_510ce826.png"
im = Image.open(p)
w, h = im.size

# Let's crop into quarters horizontally:
im.crop((0, 0, w//3, h)).save("scripts/part1.png")
im.crop((w//3, 0, 2*w//3, h)).save("scripts/part2.png")
im.crop((2*w//3, 0, w, h)).save("scripts/part3.png")

print("Saved part1, part2, part3")
