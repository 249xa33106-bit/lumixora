from PIL import Image

im = Image.open('public/lumina_3d_classroom.jpg')
w, h = im.size
print("Size:", w, h)

# Let's crop Lumina's full body:
# In the 1024x576 image, Lumina is roughly:
# x from ~170 to ~530
# y from ~120 to 576 (bottom)
lumina_body = im.crop((160, 110, 520, 576))
lumina_body.save('public/lumina_body_crop.png')
print("Body crop saved:", lumina_body.size)

# Let's crop her head/face for micro-movements, blinking & lip-sync:
# Her head is roughly x: 200-340, y: 120-260
lumina_face = im.crop((205, 120, 345, 260))
lumina_face.save('public/lumina_face_closeup.png')
print("Face closeup saved:", lumina_face.size)

# Let's crop her pointing right arm/hand:
# x: 380-530, y: 380-490
lumina_hand = im.crop((390, 380, 520, 480))
lumina_hand.save('public/lumina_hand_gesture.png')
print("Hand gesture saved:", lumina_hand.size)

# Let's crop the digital whiteboard area:
# x: 400 to 920, y: 80 to 400
wb_area = im.crop((400, 80, 920, 400))
wb_area.save('public/lumina_wb_crop.png')
print("Whiteboard crop saved:", wb_area.size)
