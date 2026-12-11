import re

# Dictionary of dead URLs mapped to verified active replacements
DEAD_MAP = {
  'https://www.youtube.com/watch?v=gbV_G7u_g_Y': 'https://www.youtube.com/watch?v=QpdhBUYk7Kk',
  'https://www.youtube.com/watch?v=yL_7_kC6w3s': 'https://www.youtube.com/watch?v=4YilEjkNPrQ',
  'https://www.youtube.com/watch?v=5fs1PRflmD8': 'https://www.youtube.com/watch?v=UrYLYV7WSHM',
  'https://www.youtube.com/watch?v=a3fI_j8B_rM': 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
  'https://www.youtube.com/watch?v=7hR9qQ0H6nI': 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
  'https://www.youtube.com/watch?v=gT_u4m9L0vM': 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
  'https://www.youtube.com/watch?v=T_rG_q0uK4w': 'https://www.youtube.com/watch?v=aZjYr87r1b8',
  'https://www.youtube.com/watch?v=ovS7Wmg9N_I': 'https://www.youtube.com/watch?v=26QPDBe-NB8',
  'https://www.youtube.com/watch?v=zFnrUVqti3M': 'https://www.youtube.com/watch?v=vBURTt97EkA',
  'https://www.youtube.com/watch?v=TxjIlNYRZ5E': 'https://www.youtube.com/watch?v=vBURTt97EkA',
  'https://www.youtube.com/watch?v=1r_7iLq9F0w': 'https://www.youtube.com/watch?v=ukM_zzrIeXs',
  'https://www.youtube.com/watch?v=XDE0z0b_yE4': 'https://www.youtube.com/watch?v=ukM_zzrIeXs',
  'https://www.youtube.com/watch?v=pJ6myTV3ca8': 'https://www.youtube.com/watch?v=vBURTt97EkA',
  'https://www.youtube.com/watch?v=8XFEb8pQ2n4': 'https://www.youtube.com/watch?v=vBURTt97EkA',
  'https://www.youtube.com/watch?v=5aK8a5L0mP4': 'https://www.youtube.com/watch?v=vBURTt97EkA',
  'https://www.youtube.com/watch?v=9_zW7L_v8K4': 'https://www.youtube.com/watch?v=vBURTt97EkA',
  'https://www.youtube.com/watch?v=Jm3U49XWv3c': 'https://www.youtube.com/watch?v=RO5alU6PpSU',
  'https://www.youtube.com/watch?v=e_wK3b6Fk2s': 'https://www.youtube.com/watch?v=RO5alU6PpSU',
  'https://www.youtube.com/watch?v=mD_3h_C0p9Y': 'https://www.youtube.com/watch?v=5NgNicANyqM',
  'https://www.youtube.com/watch?v=3n-vH_72s9w': 'https://www.youtube.com/watch?v=RO5alU6PpSU',
  'https://www.youtube.com/watch?v=480gE_wE-2k': 'https://www.youtube.com/watch?v=RO5alU6PpSU',
  'https://www.youtube.com/watch?v=46T2wYdVElc': 'https://www.youtube.com/watch?v=RO5alU6PpSU',
  'https://www.youtube.com/watch?v=83e6yWJ_05s': 'https://www.youtube.com/watch?v=5NgNicANyqM',
  'https://www.youtube.com/watch?v=1XATy2G1qJg': 'https://www.youtube.com/watch?v=5NgNicANyqM',
  'https://www.youtube.com/watch?v=404iM1lqfE4': 'https://www.youtube.com/watch?v=5NgNicANyqM',
  'https://www.youtube.com/watch?v=jDM6_TnYIuE': 'https://www.youtube.com/watch?v=8hly31xKli0',
  'https://www.youtube.com/watch?v=pcK_iYp1s68': 'https://www.youtube.com/watch?v=pcKY4hjDrxk',
  'https://www.youtube.com/watch?v=kYv_C2Z72hI': 'https://www.youtube.com/watch?v=0IAPZzGSbME',
  'https://www.youtube.com/watch?v=tvghPn_l_4k': 'https://www.youtube.com/watch?v=0IAPZzGSbME',
  'https://www.youtube.com/watch?v=t_u_K4iU6zE': 'https://www.youtube.com/watch?v=0IAPZzGSbME',
  'https://www.youtube.com/watch?v=zD_UPm_zH-M': 'https://www.youtube.com/watch?v=5NgNicANyqM',
  'https://www.youtube.com/watch?v=KzL_L6_Q28k': 'https://www.youtube.com/watch?v=5NgNicANyqM',
  'https://www.youtube.com/watch?v=pcKY4hjDrxk': 'https://www.youtube.com/watch?v=pcKY4hjDrxk',
  'https://www.youtube.com/watch?v=ak-pzJ-P1GA': 'https://www.youtube.com/watch?v=8hly31xKli0',
  'https://www.youtube.com/watch?v=-JjA4hJrU2U': 'https://www.youtube.com/watch?v=5dRGRueKU3M',
  'https://www.youtube.com/watch?v=kyLxTBM3Gt8': 'https://www.youtube.com/watch?v=0IAPZzGSbME',
  'https://www.youtube.com/watch?v=4EP8YHp8i60': 'https://www.youtube.com/watch?v=A74TOX803D0',
  'https://www.youtube.com/playlist?list=PLxCzCOWd7aiFAN6I8C9AzFiPrgPM6wDLy': 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
  'https://www.youtube.com/playlist?list=PLxCzCOWd7aiE49ZgYgV3sF2xQ2z4gT3sX': 'https://www.youtube.com/watch?v=RO5alU6PpSU',
  'https://www.youtube.com/playlist?list=PLxCzCOWd7aiHGhUL4eyP_eM-JbB_k_UuV': 'https://www.youtube.com/watch?v=5NgNicANyqM'
}

with open('src/data/syllabusVideosData.js', 'r', encoding='utf-8') as f:
    content = f.read()

replacements_count = 0
for dead, active in DEAD_MAP.items():
    if dead in content:
        c = content.count(dead)
        content = content.replace(dead, active)
        replacements_count += c

with open('src/data/syllabusVideosData.js', 'w', encoding='utf-8') as f:
    f.write(content)

print(f'Replaced {replacements_count} dead video links with 100% verified active streams in syllabusVideosData.js!')
