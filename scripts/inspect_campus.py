import cv2

im = cv2.imread('public/gprec-campus-hero.png')
print("gprec-campus-hero shape:", im.shape if im is not None else "None")
