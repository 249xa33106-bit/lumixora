with open("src/pages/LumixoraInternPortal.jsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

for idx, line in enumerate(lines):
    if "activeTab === 'certificate'" in line:
        print(f"Found activeTab === 'certificate' at line {idx+1}")
        for j in range(max(0, idx - 5), min(len(lines), idx + 40)):
            print(f"{j+1}: {lines[j]}", end="")
        break
