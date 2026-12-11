import struct, json

def inspect_glb(path):
    print("=== Inspecting", path, "===")
    with open(path, 'rb') as f:
        magic = f.read(4)
        version, length = struct.unpack('<II', f.read(8))
        chunk_len, chunk_type = struct.unpack('<II', f.read(8))
        json_data = f.read(chunk_len).decode('utf-8')
        gltf = json.loads(json_data)
        
        # Animations
        anims = gltf.get('animations', [])
        print(f"Total animations: {len(anims)}")
        for idx, a in enumerate(anims):
            print(f"  Anim #{idx}: name='{a.get('name', 'unnamed')}'")

        # Meshes & Skins
        skins = gltf.get('skins', [])
        print(f"Total skins (skeletons): {len(skins)}")
        for idx, s in enumerate(skins):
            print(f"  Skin #{idx}: name='{s.get('name', 'unnamed')}', joints count={len(s.get('joints', []))}")

inspect_glb('public/models/Xbot.glb')
inspect_glb('public/models/Michelle.glb')
