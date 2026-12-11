import struct, json

def check_anim_tracks(path):
    print("=== Checking anim tracks in", path, "===")
    with open(path, 'rb') as f:
        f.read(12)
        chunk_len, chunk_type = struct.unpack('<II', f.read(8))
        gltf = json.loads(f.read(chunk_len).decode('utf-8'))
        anims = gltf.get('animations', [])
        nodes = gltf.get('nodes', [])
        for a in anims:
            channels = a.get('channels', [])
            target_nodes = [nodes[c['target']['node']]['name'] for c in channels[:5]]
            print(f"Anim '{a['name']}' has {len(channels)} channels. Sample targets:", target_nodes)

check_anim_tracks('public/models/Michelle.glb')
check_anim_tracks('public/models/Xbot.glb')
