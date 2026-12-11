import cv2

im = cv2.imread('public/dashboard_hero_scholar.png')
print("Shape:", im.shape)

# Let's inspect corner pixels
print("Top-left:", im[0, 0])
print("Top-right:", im[0, -1])
print("Bottom-left:", im[-1, 0])
print("Bottom-right:", im[-1, -1])
