with open("src/pages/LumixoraInternPortal.jsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

cert_start = None
for idx, line in enumerate(lines):
    if "activeTab === 'certificate'" in line:
        cert_start = idx
        break

if cert_start is not None:
    for j in range(cert_start, min(len(lines), cert_start + 200)):
        if "taskModalOpen &&" in lines[j]:
            print(f"Ends before taskModalOpen at line {j+1}")
            for k in range(j - 15, j + 5):
                print(f"{k+1}: {lines[k]}", end="")
            break
