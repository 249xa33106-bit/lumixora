from PIL import Image

im = Image.open('public/lumina_mentor_exact.jpg')
width, height = im.size

# Let's crop candidate regions around her face:
# Width is 1024. In the image, Lumina is roughly between x=180 and x=500.
# Her head is roughly between y=60 and y=360.
face_crop = im.crop((260, 60, 460, 320))
face_crop.save('public/lumina_face_crop.jpg')
print("Cropped face saved to public/lumina_face_crop.jpg")
