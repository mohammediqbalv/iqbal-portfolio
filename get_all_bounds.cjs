const fs = require('fs');
const { PNG } = require('pngjs');

function checkBounds(file) {
  const buf = fs.readFileSync('src/assets/character/' + file);
  const png = PNG.sync.read(buf);

  let minX = png.width, maxX = 0, minY = png.height, maxY = 0;

  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      const alpha = png.data[(y * png.width + x) * 4 + 3];
      if (alpha > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  console.log(`${file}: size=${png.width}x${png.height}, char=${maxX-minX+1}x${maxY-minY+1}, feetY=${maxY}, padBottom=${png.height - maxY}`);
}

['idle-down.png', 'idle-up.png', 'idle-left.png', 'idle-right.png'].forEach(checkBounds);
