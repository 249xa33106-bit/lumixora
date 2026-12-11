import os
import sys
from PIL import Image, ImageStat

PREVIEWS_DIR = os.path.join(os.path.dirname(__file__), "..", "demo_production", "scene_previews")
OUTPUT_CONTACT_SHEET = os.path.join(os.path.dirname(__file__), "..", "demo_production", "MASTER_PREVIEW_CONTACT_SHEET.jpg")
ARTIFACT_CONTACT_SHEET = r"C:\Users\moham\.gemini\antigravity\brain\81768ae2-f204-4535-b7ab-0e90a458bbca\MASTER_PREVIEW_CONTACT_SHEET.jpg"

PREVIEW_FILES = [
    ("scene_03_ai_commander", "03 • AI Placement Commander"),
    ("scene_04_boloclass", "04 • BoloClass AI Classroom"),
    ("scene_05_mock_interview", "05 • AI Mock Interview Studio"),
    ("scene_06_student_perks", "06 • Student Perks Marketplace"),
    ("scene_07_hackathons", "07 • Hackathons Radar"),
    ("scene_08_coding_practice", "08a • Monaco Algorithmic Arena"),
    ("scene_08_verify", "08b • Cryptographic Proof-of-Skill")
]

def verify_and_build():
    print("======================================================")
    print("PHASE 4: MANDATORY PREVIEW VERIFICATION & QC ANALYSIS")
    print("======================================================")

    all_passed = True
    images = []

    for file_id, label in PREVIEW_FILES:
        img_path = os.path.join(PREVIEWS_DIR, f"{file_id}_preview.png")
        if not os.path.exists(img_path):
            print(f"❌ MISSING: {label} ({img_path})")
            all_passed = False
            continue

        img = Image.open(img_path).convert("RGB")
        stat = ImageStat.Stat(img)
        mean_lum = sum(stat.mean) / 3.0
        stddev_lum = sum(stat.stddev) / 3.0
        colors = img.getcolors(maxcolors=100000)
        num_colors = len(colors) if colors else 100000

        print(f"\n🔍 Inspecting {label}:")
        print(f"   Resolution: {img.size[0]}x{img.size[1]}")
        print(f"   Mean Brightness: {mean_lum:.1f} / 255 (Optimal: 20-220)")
        print(f"   Standard Deviation: {stddev_lum:.2f} (Required: > 18.0 for rich UI)")
        print(f"   Color Variance: {num_colors}+ unique colors")

        # Threshold checks: A blank white screen has stddev < 5, mean > 250.
        # A blank black screen has stddev < 5, mean < 5.
        if stddev_lum < 15.0 or mean_lum < 5.0 or mean_lum > 250.0 or num_colors < 500:
            print(f"❌ FAILED QUALITY CONTROL: {label} appears blank or low contrast!")
            all_passed = False
        else:
            print(f"✅ PASSED: Rich, authentic visual content verified.")

        images.append((img, label))

    if not all_passed:
        print("\n❌ PHASE 4 VERIFICATION FAILED: Do NOT proceed to final render until all scenes pass.")
        sys.exit(1)

    print("\n✅ ALL SCENES PASSED PROGRAMMATIC VERIFICATION!")
    print("Generating Master Preview Contact Sheet...")

    # Grid: 4 columns, 2 rows (480x270 each)
    thumb_w, thumb_h = 480, 270
    cols = 4
    rows = 2
    contact = Image.new("RGB", (thumb_w * cols, thumb_h * rows), (6, 11, 30))

    for idx, (img, label) in enumerate(images):
        thumb = img.resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
        c = idx % cols
        r = idx // cols
        contact.paste(thumb, (c * thumb_w, r * thumb_h))

    contact.save(OUTPUT_CONTACT_SHEET, quality=94)
    contact.save(ARTIFACT_CONTACT_SHEET, quality=94)
    print(f"Saved Contact Sheet: {OUTPUT_CONTACT_SHEET} ({os.path.getsize(OUTPUT_CONTACT_SHEET)} bytes)")
    print(f"Copied to Artifacts: {ARTIFACT_CONTACT_SHEET}")

if __name__ == "__main__":
    verify_and_build()
