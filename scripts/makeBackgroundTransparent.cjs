const fs = require('fs');
const { PNG } = require('pngjs');

// Center of image is (512, 512).
// Radius of the circle: let's scan outwards from center to find where the neon ring is
fs.createReadStream('public/founder_sowban.png')
  .pipe(new PNG())
  .on('parsed', function() {
    const cx = 512;
    const cy = 512;
    
    // Find the outer edge of the neon ring and head
    // For every pixel, calculate distance from center (cx, cy)
    // The ring has radius ~ 420px, and head hair extends slightly higher (~ y=60, dy=452)
    
    // Let's make pure black pixels outside the person and ring completely transparent!
    // We can do a flood fill from (0,0) across contiguous black background!
    const width = this.width;
    const height = this.height;
    const data = this.data;
    
    const visited = new Uint8Array(width * height);
    const queue = [];

    function isBlack(idx) {
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      // Black threshold (dark background)
      return (r < 18 && g < 18 && b < 18);
    }

    // Seed all 4 borders
    for (let x = 0; x < width; x++) {
      queue.push([x, 0]);
      queue.push([x, height - 1]);
    }
    for (let y = 0; y < height; y++) {
      queue.push([0, y]);
      queue.push([width - 1, y]);
    }

    let head = 0;
    while (head < queue.length) {
      const [x, y] = queue[head++];
      const pos = y * width + x;
      if (visited[pos]) continue;
      visited[pos] = 1;

      const idx = pos << 2;
      if (isBlack(idx)) {
        // Set alpha to 0 (fully transparent)
        data[idx + 3] = 0;

        // Push 4 neighbors
        if (x > 0 && !visited[pos - 1]) queue.push([x - 1, y]);
        if (x < width - 1 && !visited[pos + 1]) queue.push([x + 1, y]);
        if (y > 0 && !visited[pos - width]) queue.push([x, y - 1]);
        if (y < height - 1 && !visited[pos + width]) queue.push([x, y + 1]);
      }
    }

    console.log('Processed transparent flood fill. Made', head, 'boundary pixels transparent.');

    // Write transparent PNG
    this.pack()
      .pipe(fs.createWriteStream('public/founder_sowban.png'))
      .on('finish', () => {
        console.log('Successfully saved transparent founder_sowban.png');
        fs.copyFileSync('public/founder_sowban.png', 'dist/founder_sowban.png');
        fs.copyFileSync('public/founder_sowban.png', 'public/founder.png');
        fs.copyFileSync('public/founder_sowban.png', 'dist/founder.png');
        console.log('Synced to dist and public');
      });
  });
