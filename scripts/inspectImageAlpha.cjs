const fs = require('fs');
const { PNG } = require('pngjs');

fs.createReadStream('public/founder_sowban.png')
  .pipe(new PNG())
  .on('parsed', function() {
    console.log('Parsed width:', this.width, 'height:', this.height);
    const corners = [
      [0, 0], [10, 10], [1023, 0], [0, 1023], [1023, 1023], [512, 10]
    ];
    corners.forEach(([x, y]) => {
      const idx = (this.width * y + x) << 2;
      console.log('Pixel (' + x + ',' + y + '): R=' + this.data[idx] + ' G=' + this.data[idx+1] + ' B=' + this.data[idx+2] + ' A=' + this.data[idx+3]);
    });
  });
