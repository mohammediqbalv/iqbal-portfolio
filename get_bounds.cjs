const fs = require('fs');
const { PNG } = require('pngjs');

const buf = fs.readFileSync('src/assets/character/idle-down.png');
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

console.log(`Image size: ${png.width}x${png.height}`);
console.log(`Character bounds: x=${minX}, y=${minY}, w=${maxX - minX + 1}, h=${maxY - minY + 1}`);
console.log(`Feet are at y=${maxY}, distance from bottom: ${png.height - maxY}`);
