import re

# Read current NexusMissionBoard.jsx
with open("src/components/internPortal/NexusMissionBoard.jsx", "r", encoding="utf-8") as f:
    code = f.read()

print(f"Current length: {len(code)}")
