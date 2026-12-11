from PIL import Image
import os

dir_path = os.path.join("demo_production", "portal_snapshots")
files = [
    "01_ai_commander.png",
    "02_boloclass.png",
    "03_interview.png",
    "04_student_perks.png",
    "05_hackathons.png",
    "06_coding_practice.png",
    "07_verify.png",
    "08_tech_pulse.png"
]

print("Inspecting snapshot images:")
for f in files:
    p = os.path.join(dir_path, f)
    if os.path.exists(p):
        img = Image.open(p)
        colors = img.getcolors(maxcolors=256*256)
        print(f"{f}: size={img.size}, mode={img.mode}, unique_colors={len(colors) if colors else '>65536'}")

# Generate a high-resolution contact sheet (4 columns, 2 rows)
thumb_w = 480
thumb_h = 270
contact = Image.new("RGB", (thumb_w * 4, thumb_h * 2), (10, 15, 30))

for idx, f in enumerate(files):
    p = os.path.join(dir_path, f)
    if os.path.exists(p):
        img = Image.open(p).convert("RGB")
        img_thumb = img.resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
        row = idx // 4
        col = idx % 4
        contact.paste(img_thumb, (col * thumb_w, row * thumb_h))

contact_path = os.path.join("demo_production", "portal_contact_sheet.jpg")
contact.save(contact_path, quality=92)
print(f"\nContact sheet saved: {contact_path} (size: {os.path.getsize(contact_path)} bytes)")
