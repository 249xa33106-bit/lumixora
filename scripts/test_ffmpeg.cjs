const ffmpeg = require('ffmpeg-static');
const { execSync } = require('child_process');

try {
  const version = execSync(`"${ffmpeg}" -version`).toString().split('\n')[0];
  console.log('FFmpeg binary verified:', version);
} catch (err) {
  console.error('FFmpeg error:', err.message);
}
