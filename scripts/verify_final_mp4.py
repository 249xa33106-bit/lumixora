import os
import subprocess
from PIL import Image, ImageStat

ffmpeg = r"C:\Users\moham\OneDrive\Documents\startup\node_modules\ffmpeg-static\ffmpeg.exe"
video_path = r"C:\Users\moham\OneDrive\Documents\startup\public\LUMIXORA_90S_CINEMATIC_DEMO.mp4"
out_dir = r"C:\Users\moham\OneDrive\Documents\startup\demo_production\final_mp4_frames"
os.makedirs(out_dir, exist_ok=True)

TIMESTAMPS = [
    (4.0, "01_prologue"),
    (11.5, "02_brand_reveal"),
    (20.0, "03_ai_commander"),
    (30.0, "04_boloclass"),
    (40.0, "05_mock_interview"),
    (49.5, "06_student_perks"),
    (58.5, "07_hackathons"),
    (66.5, "08a_code_arena"),
    (73.0, "08b_verification"),
    (83.0, "09_finale")
]

print("Extracting representative frames directly from final MP4...")
frames = []
all_ok = True

for ts, label in TIMESTAMPS:
    out_frame = os.path.join(out_dir, f"{label}.jpg")
    cmd = f'"{ffmpeg}" -y -ss {ts} -i "{video_path}" -vframes 1 -q:v 2 "{out_frame}"'
    subprocess.run(cmd, shell=True, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    
    img = Image.open(out_frame).convert("RGB")
    stat = ImageStat.Stat(img)
    mean_lum = sum(stat.mean) / 3.0
    stddev_lum = sum(stat.stddev) / 3.0
    colors = img.getcolors(maxcolors=100000)
    num_colors = len(colors) if colors else 100000
    
    print(f"\nFrame at {ts}s [{label}]:")
    print(f"  Mean: {mean_lum:.1f} | StdDev: {stddev_lum:.2f} | Colors: {num_colors}+")
    
    if stddev_lum < 10.0 and (mean_lum < 5.0 or mean_lum > 250.0):
        print(f"  ❌ FAILED: Frame at {ts}s is BLANK!")
        all_ok = False
    else:
        print(f"  ✅ VERIFIED: Real visual content confirmed.")
    
    frames.append((img, label, ts))

if all_ok:
    print("\n✅ ALL 10 SCENES VERIFIED WITH ZERO BLANK FRAMES!")
    
    # 5 columns x 2 rows
    w, h = 384, 216
    grid = Image.new("RGB", (w * 5, h * 2), (5, 8, 20))
    for idx, (img, label, ts) in enumerate(frames):
        thumb = img.resize((w, h), Image.Resampling.LANCZOS)
        c = idx % 5
        r = idx // 5
        grid.paste(thumb, (c * w, r * h))
    
    artifact_sheet = r"C:\Users\moham\.gemini\antigravity\brain\81768ae2-f204-4535-b7ab-0e90a458bbca\FINAL_VERIFIED_CONTACT_SHEET.jpg"
    grid.save(artifact_sheet, quality=94)
    print(f"Contact sheet saved to artifacts: {artifact_sheet}")
