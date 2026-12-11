from PIL import Image

face = Image.open('public/lumina_face_closeup.png')
w, h = face.size
print("Face size:", w, h)

# Eyes crop
eyes = face.crop((30, 40, 110, 80))
eyes.save('public/lumina_eyes.png')

# Mouth crop
mouth = face.crop((45, 80, 100, 120))
mouth.save('public/lumina_mouth.png')
print("Eyes and mouth cropped successfully.")
