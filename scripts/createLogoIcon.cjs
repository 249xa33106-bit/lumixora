const fs = require('fs');
const { PNG } = require('pngjs');

// Read the uploaded full logo image (which is 1792x1024 or similar)
fs.createReadStream('public/lumixora_brand_logo.png')
  .pipe(new PNG())
  .on('parsed', function() {
    console.log('Original Logo Dimensions:', this.width, 'x', this.height);

    // Let's create an icon crop centered around the graduation cap emblem:
    // In a 16:9 banner (e.g., 1792x1024), the emblem center is roughly:
    // cx ~ 0.5 * width, cy ~ 0.35 * height, with size ~ 520x520
    const iconSize = Math.round(this.height * 0.62);
    const startX = Math.round((this.width - iconSize) / 2);
    const startY = Math.round(this.height * 0.05);

    console.log('Icon Crop:', { startX, startY, iconSize });

    const iconPng = new PNG({ width: iconSize, height: iconSize });

    for (let y = 0; y < iconSize; y++) {
      for (let x = 0; x < iconSize; x++) {
        const srcX = startX + x;
        const srcY = startY + y;
        const srcIdx = (this.width * srcY + srcX) << 2;
        const dstIdx = (iconSize * y + x) << 2;

        iconPng.data[dstIdx] = this.data[srcIdx];
        iconPng.data[dstIdx + 1] = this.data[srcIdx + 1];
        iconPng.data[dstIdx + 2] = this.data[srcIdx + 2];
        iconPng.data[dstIdx + 3] = this.data[srcIdx + 3];
      }
    }

    iconPng.pack()
      .pipe(fs.createWriteStream('public/lumixora_logo_icon.png'))
      .on('finish', () => {
        console.log('Saved public/lumixora_logo_icon.png');
        fs.copyFileSync('public/lumixora_logo_icon.png', 'dist/lumixora_logo_icon.png');
        fs.copyFileSync('public/lumixora_logo_icon.png', 'public/favicon.png');
        fs.copyFileSync('public/lumixora_logo_icon.png', 'dist/favicon.png');
        console.log('Synced icon to favicon and dist');
      });
  });
