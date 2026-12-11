import cv2

files = [
    'public/target_hero_card.png',
    'public/current_hero_check.png',
    'public/reference_hero_only.png',
    'public/dashboard_hero_scholar.png',
    'public/dashboard_hero_banner.png',
    'public/hero_card_full.png'
]

for f in files:
    im = cv2.imread(f, cv2.IMREAD_UNCHANGED)
    if im is not None:
        print(f"{f}: shape={im.shape}")
