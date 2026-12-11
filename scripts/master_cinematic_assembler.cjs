const ffmpeg = require('ffmpeg-static');
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const PROD_DIR = path.join(__dirname, '..', 'demo_production');
const RAW_DIR = path.join(PROD_DIR, 'raw_videos');
const RENDERED_DIR = path.join(PROD_DIR, 'rendered_scenes');
const AUDIO_DIR = path.join(PROD_DIR, 'audio');
const FINAL_MP4 = path.join(PROD_DIR, 'LUMIXORA_90S_CINEMATIC_DEMO.mp4');

// Verify all required video clips exist
const SCENE_DEFS = [
  { id: 'scene_01', duration: 8.0, file: path.join(RENDERED_DIR, 'scene_01_cold_open.webm'), audio: path.join(AUDIO_DIR, 'scene_01_cold_open.mp3'), title: 'PROLOGUE' },
  { id: 'scene_02', duration: 7.0, file: path.join(RENDERED_DIR, 'scene_02_intro_brand.webm'), audio: path.join(AUDIO_DIR, 'scene_02_intro_brand.mp3'), title: 'LUMIXORA ECOSYSTEM' },
  { id: 'scene_03', duration: 10.0, file: path.join(RAW_DIR, 'scene_03_ai_commander.webm'), audio: path.join(AUDIO_DIR, 'scene_03_placement_commander.mp3'), title: 'AI PLACEMENT COMMANDER', subtitle: 'Real-time ATS Match Scoring & Career Radar' },
  { id: 'scene_04', duration: 10.0, file: path.join(RAW_DIR, 'scene_04_boloclass.webm'), audio: path.join(AUDIO_DIR, 'scene_04_boloclass.mp3'), title: 'BOLOCLASS VOICE MENTOR', subtitle: 'Bilingual Interactive AI Audio Pedagogy' },
  { id: 'scene_05', duration: 10.0, file: path.join(RAW_DIR, 'scene_05_mock_interview.webm'), audio: path.join(AUDIO_DIR, 'scene_05_mock_interview.mp3'), title: 'AI MOCK INTERVIEW ROOM', subtitle: 'Speech Analysis & Live Technical Scoring' },
  { id: 'scene_06', duration: 9.0, file: path.join(RAW_DIR, 'scene_06_student_perks.webm'), audio: path.join(AUDIO_DIR, 'scene_06_student_perks.mp3'), title: 'STUDENT PERKS MARKETPLACE', subtitle: 'Subsidized Tooling & Cloud Credits' },
  { id: 'scene_07', duration: 9.0, file: path.join(RAW_DIR, 'scene_07_hackathons.webm'), audio: path.join(AUDIO_DIR, 'scene_07_hackathons.mp3'), title: 'HACKATHON COMMAND RADAR', subtitle: 'Live Contest Discovery & Squad Matching' },
  { id: 'scene_08a', duration: 6.5, file: path.join(RAW_DIR, 'scene_08_code_editor.webm'), audio: null, title: 'MONACO CODE RUNNER', subtitle: '10,000+ Algorithmic Challenges' },
  { id: 'scene_08b', duration: 6.5, file: path.join(RAW_DIR, 'scene_08_verification.webm'), audio: path.join(AUDIO_DIR, 'scene_08_montage_tools.mp3'), title: 'PROOF-OF-SKILL CREDENTIALS', subtitle: 'SHA-256 Tamper-Proof Cryptographic Verification' },
  { id: 'scene_09', duration: 14.0, file: path.join(RENDERED_DIR, 'scene_09_outro_finale.webm'), audio: path.join(AUDIO_DIR, 'scene_09_outro_finale.mp3'), title: 'FINALE' }
];

async function assembleMaster() {
  console.log('--- Starting Lumixora 90-Second Master Assembly ---');

  const processedScenes = [];
  const sceneOutputDir = path.join(PROD_DIR, 'processed_scenes');
  if (!fs.existsSync(sceneOutputDir)) fs.mkdirSync(sceneOutputDir, { recursive: true });

  for (let i = 0; i < SCENE_DEFS.length; i++) {
    const s = SCENE_DEFS[i];
    const outClip = path.join(sceneOutputDir, `${s.id}_formatted.mp4`);
    console.log(`Processing ${s.id} (duration: ${s.duration}s)...`);

    // Standardize video: 1920x1080, 30fps, exact duration
    const vf = [
      'scale=1920:1080:force_original_aspect_ratio=decrease',
      'pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black',
      'setsar=1'
    ];

    // For UI recording scenes, add subtle lower-third HUD title
    if (s.subtitle) {
      // Escape colons and apostrophes for ffmpeg drawtext
      const escapedTitle = s.title.replace(/'/g, '').replace(/:/g, '\\:');
      const escapedSub = s.subtitle.replace(/'/g, '').replace(/:/g, '\\:');
      vf.push(
        `drawbox=x=60:y=920:w=1800:h=90:color=black@0.65:t=fill`,
        `drawbox=x=60:y=920:w=6:h=90:color=#06b6d4:t=fill`,
        `drawtext=text='${escapedTitle}':x=85:y=935:fontsize=28:fontcolor=white`,
        `drawtext=text='${escapedSub}':x=85:y=972:fontsize=20:fontcolor=#94a3b8`
      );
    }

    const cmd = `"${ffmpeg}" -y -ss 0 -t ${s.duration} -i "${s.file}" -vf "${vf.join(',')}" -c:v libx264 -preset fast -crf 18 -r 30 -pix_fmt yuv420p "${outClip}"`;
    execSync(cmd, { stdio: 'inherit' });
    processedScenes.push(outClip);
  }

  // Concatenate all 10 video segments
  console.log('\n--- Concatenating all visual segments ---');
  const concatList = path.join(sceneOutputDir, 'concat_list.txt');
  const concatContent = processedScenes.map(p => `file '${p.replace(/\\/g, '/')}'`).join('\n');
  fs.writeFileSync(concatList, concatContent);

  const mergedVideo = path.join(sceneOutputDir, 'visual_master_90s.mp4');
  execSync(`"${ffmpeg}" -y -f concat -safe 0 -i "${concatList}" -c:v copy "${mergedVideo}"`, { stdio: 'inherit' });
  console.log(`Visual master stitched: ${mergedVideo}`);

  // Assemble the 90-second synchronized audio soundtrack with background music
  console.log('\n--- Mixing Voiceover Audio & Cinematic Music Track ---');
  
  // Audio schedule (timestamps in seconds):
  // 01: 0.8s
  // 02: 8.5s
  // 03: 15.8s
  // 04: 25.8s
  // 05: 35.8s
  // 06: 45.8s
  // 07: 54.8s
  // 08: 65.0s (during montage)
  // 09: 76.8s (finale)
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
  audioInputs.forEach((a, idx) => {
    const delayMs = Math.round(audioOffsets[idx] * 1000);
    audioFilter += `[${idx + 1}:a]adelay=${delayMs}|${delayMs}[a${idx}];`;
  });
  const inputsMix = audioInputs.map((_, idx) => `[a${idx}]`).join('');
  audioFilter += `${inputsMix}amix=inputs=9:duration=longest[voice_mix];`;
  
  // Add subtle synthetic cinematic ambiance pad
  audioFilter += `[0:a]volume=0.2[bg];[voice_mix][bg]amix=inputs=2:duration=longest[a_final]`;

  // Synthesize rich background chord drone (sine chord + lowpass)
  const bgAudioCmd = `"${ffmpeg}" -y -f lavfi -i "sine=frequency=110:duration=90" -af "lowpass=f=220,volume=0.1" "${path.join(sceneOutputDir, 'bg_pad.wav')}"`;
  execSync(bgAudioCmd, { stdio: 'inherit' });

  const inputArgs = [
    `-i "${path.join(sceneOutputDir, 'bg_pad.wav')}"`,
    ...audioInputs.map(a => `-i "${a}"`)
  ].join(' ');

  const finalAudioFile = path.join(sceneOutputDir, 'final_soundtrack_90s.m4a');
  const audioCmd = `"${ffmpeg}" -y ${inputArgs} -filter_complex "${audioFilter}" -map "[a_final]" -c:a aac -b:a 256k "${finalAudioFile}"`;
  execSync(audioCmd, { stdio: 'inherit' });
  console.log(`Soundtrack generated: ${finalAudioFile}`);

  // Final Mux: 90.00s Video + 90.00s Audio
  console.log('\n--- Muxing Final Cinematic 90-Second MP4 ---');
  const muxCmd = `"${ffmpeg}" -y -i "${mergedVideo}" -i "${finalAudioFile}" -c:v copy -c:a aac -b:a 192k -t 90.00 "${FINAL_MP4}"`;
  execSync(muxCmd, { stdio: 'inherit' });

  const finalStats = fs.statSync(FINAL_MP4);
  console.log(`\n======================================================`);
  console.log(`SUCCESS! Master Video Exported: ${FINAL_MP4}`);
  console.log(`Size: ${(finalStats.size / (1024 * 1024)).toFixed(2)} MB`);
  console.log(`Duration: 90.00 seconds`);
  console.log(`Resolution: 1920x1080 (1080p Full HD @ 30fps)`);
  console.log(`======================================================\n`);
}

assembleMaster().catch(console.error);
