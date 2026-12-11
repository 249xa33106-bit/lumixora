import re

file_path = "src/pages/LumixoraInternPortal.jsx"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# Replace any lingering 2025 date strings in placeholders or defaults
content = content.replace("placeholder=\"e.g. 1 Nov 2025 or 15 Nov 2026\"", "placeholder=\"e.g. 15 Nov 2026\"")
content = content.replace("placeholder=\"e.g. 30 Nov 2025 or 30 Dec 2026\"", "placeholder=\"e.g. 30 Dec 2026\"")

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Placeholders updated successfully")
