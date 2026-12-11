import re

broken = [
"https://www.youtube.com/watch?v=83e6yWJ_05s",
"https://www.youtube.com/watch?v=8XFEb8pQ2n4",
"https://www.youtube.com/watch?v=zg5v2vZxp9k",
"https://www.youtube.com/watch?v=zD_UPm_zH-M",
"https://www.youtube.com/playlist?list=PLxCzCOWd7aiHGhUL4eyP_eM-JbB_k_UuV",
"https://www.youtube.com/watch?_HRA37X8N_Q",
"https://www.youtube.com/watch?v=404iM1lqfE4",
"https://www.youtube.com/watch?v=e_wK3b6Fk2s",
"https://www.youtube.com/watch?v=pcK_iYp1s68",
"https://www.youtube.com/watch?v=enI_exwq3Gs",
"https://www.youtube.com/watch?v=yL_7_kC6w3s",
"https://www.youtube.com/watch?v=vLnPwxZd34I",
"https://www.youtube.com/watch?v=zjxXwD5qTfQ",
"https://www.youtube.com/watch?v=rg1P9VpD_B0",
"https://www.youtube.com/watch?v=W145DXs8fG8",
"https://www.youtube.com/watch?v=gbV_G7u_g_Y",
"https://www.youtube.com/watch?v=kYv_C2Z72hI",
"https://www.youtube.com/watch?v=480gE_wE-2k",
"https://www.youtube.com/watch?v=QwtQj46rUa4",
"https://www.youtube.com/watch?v=46T2wYdVElc",
"https://www.youtube.com/watch?v=J8n5rV2W6tM",
"https://www.youtube.com/watch?v=7hR9qQ0H6nI",
"https://www.youtube.com/watch?v=4Q_lB_c3lU",
"https://www.youtube.com/watch?v=gT_u4m9L0vM",
"https://www.youtube.com/watch?v=a3fI_j8B_rM",
"https://www.youtube.com/watch?v=9_zW7L_v8K4",
"https://www.youtube.com/watch?v=JflhwH15OR4",
"https://www.youtube.com/watch?v=f65OiUP1qMM",
"https://www.youtube.com/watch?v=T_rG_q0uK4w",
"https://www.youtube.com/watch?v=6r0dK7u1GkY",
"https://www.youtube.com/playlist?list=PL9gnSGHSqcnoqBXdMwUTjGgi95E2CpXTU",
"https://www.youtube.com/watch?v=XDE0z0b_yE4",
"https://www.youtube.com/watch?v=BSvc586N45E",
"https://www.youtube.com/watch?v=msyGUtUCun8",
"https://www.youtube.com/watch?v=1XATy2G1qJg",
"https://www.youtube.com/watch?v=5aK8a5L0mP4",
"https://www.youtube.com/watch?v=Jm3U49XWv3c",
"https://www.youtube.com/watch?v=Z8svOqfqDnl",
"https://www.youtube.com/watch?v=jDM6_TnYIuE",
"https://www.youtube.com/watch?v=kyLxTBM3Gt8",
"https://www.youtube.com/watch?v=t_u_K4iU6zE",
"https://www.youtube.com/playlist?list=PLxCzCOWd7aiE49ZgYgV3sF2xQ2z4gT3sX",
"https://www.youtube.com/watch?v=TxjIlNYRZ5E",
"https://www.youtube.com/watch?v=pJ6myTV3ca8",
"https://www.youtube.com/watch?v=1r_7iLq9F0w",
"https://www.youtube.com/watch?v=KzL_L6_Q28k",
"https://www.youtube.com/watch?v=Yf7L2tT-6Z4",
"https://www.youtube.com/watch?v=ovS7Wmg9N_I",
"https://www.youtube.com/watch?v=3n-vH_72s9w",
"https://www.youtube.com/watch?v=fwpFkTXpYrg",
"https://www.youtube.com/watch?v=ak-pzJ-P1GA",
"https://www.youtube.com/watch?v=4EP8YHp8i60",
"https://www.youtube.com/watch?v=W9QJ8HaRvSw",
"https://www.youtube.com/watch?v=tvghPn_l_4k",
"https://www.youtube.com/watch?v=5fs1PRflmD8",
"https://www.youtube.com/playlist?list=PLBlnK6fEyqRgMCUAG0XR3PKEZ9fxrapGg",
"https://www.youtube.com/playlist?list=PLxCzCOWd7aiFAN6I8C9AzFiPrgPM6wDLy",
"https://www.youtube.com/watch?v=-JjA4hJrU2U",
"https://www.youtube.com/watch?v=pcKY4hjDrxk",
"https://www.youtube.com/watch?v=zFnrUVqti3M",
"https://www.youtube.com/watch?v=mD_3h_C0p9Y",
"https://www.youtube.com/watch?v=7uV8-W3K-2E"
]

with open('src/data/syllabusVideosData.js', 'r', encoding='utf-8') as f:
    lines = f.readlines()

broken_entries = []
for i, l in enumerate(lines):
    for b in broken:
        if b in l:
            # find surrounding title or subject
            ctx = ''.join(lines[max(0, i-5):min(len(lines), i+3)])
            broken_entries.append((i+1, b, ctx))

print(f'Found {len(broken_entries)} occurrences in syllabusVideosData.js')
with open('scripts/broken_contexts.txt', 'w', encoding='utf-8') as out:
    for line_no, url, ctx in broken_entries[:20]:
        out.write(f'--- Line {line_no}: {url} ---\n{ctx}\n\n')

print('Saved scripts/broken_contexts.txt')
