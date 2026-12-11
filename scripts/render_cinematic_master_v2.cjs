const ffmpeg = require('ffmpeg-static');
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const PROD_DIR = path.join(__dirname, '..', 'demo_production');
const AUTHENTIC_DIR = path.join(PROD_DIR, 'authentic_videos');
const RENDERED_DIR = path.join(PROD_DIR, 'rendered_scenes');
const AUDIO_DIR = path.join(PROD_DIR, 'audio');
const OUT_DIR = path.join(PROD_DIR, 'master_v2_scenes');
const FINAL_MP4 = path.join(PROD_DIR, 'LUMIXORA_90S_CINEMATIC_DEMO.mp4');
const PUBLIC_MP4 = path.join(__dirname, '..', 'public', 'LUMIXORA_90S_CINEMATIC_DEMO.mp4');

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

const SCENES = [
  {
    id: '01_cold_open',
    duration: 8.0,
    file: path.join(RENDERED_DIR, 'scene_01_cold_open.webm'),
    audio: path.join(AUDIO_DIR, 'scene_01_cold_open.mp3'),
    title: 'PROLOGUE'
  },
  {
    id: '02_brand_reveal',
    duration: 7.0,
    file: path.join(RENDERED_DIR, 'scene_02_intro_brand.webm'),
    audio: path.join(AUDIO_DIR, 'scene_02_intro_brand.mp3'),
    title: 'LUMIXORA • A PRODUCT OF VYOMRA'
  },
  {
    id: '03_ai_commander',
    duration: 10.0,
    file: path.join(AUTHENTIC_DIR, 'scene_03_ai_commander.webm'),
    audio: path.join(AUDIO_DIR, 'scene_03_placement_commander.mp3'),
    badge: 'AI PLACEMENT COMMANDER',
    subtitle: 'Real-time ATS Match Scoring & Career Telemetry'
  },
  {
    id: '04_boloclass',
    duration: 10.0,
    file: path.join(AUTHENTIC_DIR, 'scene_04_boloclass.webm'),
    audio: path.join(AUDIO_DIR, 'scene_04_boloclass.mp3'),
    badge: 'BOLOCLASS MULTI-AGENT CLASSROOM',
    subtitle: 'Bilingual AI Voice Tutor & Adaptive Pedagogy'
  },
  {
    id: '05_mock_interview',
    duration: 10.0,
    file: path.join(AUTHENTIC_DIR, 'scene_05_mock_interview.webm'),
    audio: path.join(AUDIO_DIR, 'scene_05_mock_interview.mp3'),
    badge: 'AI MOCK INTERVIEW STUDIO',
    subtitle: 'Speech Analysis, Technical Scoring & Code Critique'
  },
  {
    id: '06_student_perks',
    duration: 9.0,
    file: path.join(AUTHENTIC_DIR, 'scene_06_student_perks.webm'),
    audio: path.join(AUDIO_DIR, 'scene_06_student_perks.mp3'),
    badge: 'STUDENT PERKS MARKETPLACE',
    subtitle: 'Verified $14,500+ Developer Subsidies & Cloud Passes'
  },
  {
    id: '07_hackathons',
    duration: 9.0,
    file: path.join(AUTHENTIC_DIR, 'scene_07_hackathons.webm'),
    audio: path.join(AUDIO_DIR, 'scene_07_hackathons.mp3'),
    badge: 'HACKATHON COMMAND RADAR',
    subtitle: 'National Contest Discovery & ₹1 Crore+ Prize Pools'
  },
  {
    id: '08a_code_arena',
    duration: 6.5,
    file: path.join(AUTHENTIC_DIR, 'scene_08_coding_practice.webm'),
    audio: null,
    badge: 'MONACO ALGORITHMIC ARENA',
    subtitle: '10,000+ Algorithmic Challenges & Live Test Runner'
  },
  {
    id: '08b_verification',
    duration: 6.5,
    file: path.join(AUTHENTIC_DIR, 'scene_08_verify.webm'),
    audio: path.join(AUDIO_DIR, 'scene_08_montage_tools.mp3'),
    badge: 'PROOF-OF-SKILL CREDENTIALS',
    subtitle: 'SHA-256 Tamper-Proof Cryptographic Verification'
  },
  {
    id: '09_finale',
    duration: 14.0,
    file: path.join(RENDERED_DIR, 'scene_09_outro_finale.webm'),
    audio: path.join(AUDIO_DIR, 'scene_09_outro_finale.mp3'),
    title: 'FINALE'
  }
];

async function buildMasterFilm() {
  console.log('======================================================');
  console.log('PHASE 5: BUILDING MASTER 90-SECOND CINEMATIC FILM');
  console.log('======================================================');

  const processedClips = [];

  for (const s of SCENES) {
    const outFile = path.join(OUT_DIR, `${s.id}_master.mp4`);
    console.log(`\nEncoding ${s.id} (${s.duration}s)...`);

    const vf = [
      'scale=1920:1080:force_original_aspect_ratio=decrease',
      'pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black',
      'setsar=1'
    ];

    // Elegant, modern floating HUD badge for UI feature scenes
    if (s.badge) {
      const escapedBadge = s.badge.replace(/'/g, '').replace(/:/g, '\\:');
      const escapedSub = s.subtitle.replace(/'/g, '').replace(/:/g, '\\:');
      vf.push(
        `drawbox=x=60:y=910:w=1800:h=105:color=black@0.75:t=fill`,
        `drawbox=x=60:y=910:w=6:h=105:color=#06b6d4:t=fill`,
        `drawtext=text='${escapedBadge}':x=88:y=926:fontsize=30:fontcolor=white`,
        `drawtext=text='${escapedSub}':x=88:y=968:fontsize=20:fontcolor=#94a3b8`
      );
    }

    const cmd = `"${ffmpeg}" -y -ss 0 -t ${s.duration} -i "${s.file}" -vf "${vf.join(',')}" -c:v libx264 -preset fast -crf 17 -r 30 -pix_fmt yuv420p "${outFile}"`;
    execSync(cmd, { stdio: 'inherit' });
    processedClips.push(outFile);
  }

  // Concatenate visual segments
  console.log('\n--- Concatenating Visual Master Timeline ---');
  const concatFile = path.join(OUT_DIR, 'concat.txt');
  fs.writeFileSync(concatFile, processedClips.map(p => `file '${p.replace(/\\/g, '/')}'`).join('\n'));

  const visualMaster = path.join(OUT_DIR, 'visual_master.mp4');
  execSync(`"${ffmpeg}" -y -f concat -safe 0 -i "${concatFile}" -c:v copy "${visualMaster}"`, { stdio: 'inherit' });

  // Synchronize Audio
  console.log('\n--- Mixing Synchronized Narration & Atmosphere ---');
  const audioOffsets = [0.8, 8.5, 15.8, 25.8, 35.8, 45.8, 54.8, 65.0, 76.8];
  const audioInputs = [
    path.join(AUDIO_DIR, 'scene_01_cold_open.mp3'),
    path.join(AUDIO_DIR, 'scene_02_intro_brand.mp3'),
    path.join(AUDIO_DIR, 'scene_03_placement_commander.mp3'),
    path.join(AUDIO_DIR, 'scene_04_boloclass.mp3'),
    path.join(AUDIO_DIR, 'scene_05_mock_interview.mp3'),
    path.join(AUDIO_DIR, 'scene_06_student_perks.mp3'),
    path.join(AUDIO_DIR, 'scene_07_hackathons.mp3'),
    path.join(AUDIO_DIR, 'scene_08_montage_tools.mp3'),
    path.join(AUDIO_DIR, 'scene_09_outro_finale.mp3')
  ];

  let audioFilter = '';
  audioInputs.forEach((_, idx) => {
    const delayMs = Math.round(audioOffsets[idx] * 1000);
    audioFilter += `[${idx + 1}:a]adelay=${delayMs}|${delayMs}[a${idx}];`;
  });
  const inputsMix = audioInputs.map((_, idx) => `[a${idx}]`).join('');
  audioFilter += `${inputsMix}amix=inputs=9:duration=longest[voice_mix];`;
  audioFilter += `[0:a]volume=0.22[bg];[voice_mix][bg]amix=inputs=2:duration=longest[a_final]`;

  const bgPad = path.join(OUT_DIR, 'bg_pad.wav');
  execSync(`"${ffmpeg}" -y -f lavfi -i "sine=frequency=110:duration=90" -af "lowpass=f=220,volume=0.1" "${bgPad}"`, { stdio: 'inherit' });

  const inputArgs = [
    `-i "${bgPad}"`,
    ...audioInputs.map(a => `-i "${a}"`)
  ].join(' ');

  const finalAudio = path.join(OUT_DIR, 'master_soundtrack.m4a');
  execSync(`"${ffmpeg}" -y ${inputArgs} -filter_complex "${audioFilter}" -map "[a_final]" -c:a aac -b:a 256k "${finalAudio}"`, { stdio: 'inherit' });

  // Final Mux
  console.log('\n--- Exporting Final 90.00s Master MP4 ---');
  execSync(`"${ffmpeg}" -y -i "${visualMaster}" -i "${finalAudio}" -c:v copy -c:a aac -b:a 256k -t 90.00 "${FINAL_MP4}"`, { stdio: 'inherit' });
  fs.copyFileSync(FINAL_MP4, PUBLIC_MP4);

  const stats = fs.statSync(FINAL_MP4);
  console.log('\n======================================================');
  console.log('CINEMATIC MASTER PRODUCTION COMPLETE!');
  console.log(`Output: ${FINAL_MP4}`);
  console.log(`Public: ${PUBLIC_MP4}`);
  console.log(`File Size: ${(stats.size / (1024 * 1024)).toFixed(2)} MB`);
  console.log(`Duration: 90.00 seconds`);
  console.log(`Resolution: 1920x1080 Full HD @ 30fps`);
  console.log('======================================================\n');
}

buildMasterFilm().catch(console.error);
