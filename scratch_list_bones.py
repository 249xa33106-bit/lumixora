import struct, json

def list_bones(path):
    print("=== Bones for", path, "===")
    with open(path, 'rb') as f:
        f.read(12)
        chunk_len, chunk_type = struct.unpack('<II', f.read(8))
        gltf = json.loads(f.read(chunk_len).decode('utf-8'))
        nodes = gltf.get('nodes', [])
        skins = gltf.get('skins', [])
        if skins:
            joint_indices = skins[0].get('joints', [])
            joint_names = [nodes[i].get('name', f'node_{i}') for i in joint_indices]
            print(f"Total joints: {len(joint_names)}")
            print("First 15 joints:", joint_names[:15])
            print("Last 15 joints:", joint_names[-15:])

list_bones('public/models/Michelle.glb')
list_bones('public/models/Xbot.glb')
