const fs = require('fs');
const { PNG } = require('pngjs');

const buf = fs.readFileSync('src/assets/character-sheet.png');
const png = PNG.sync.read(buf);

function printAscii(sx, sy, w, h) {
  const chars = [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@'];
  let out = '';
  // sample every 4th pixel to fit in terminal
  for (let y = sy; y < sy + h; y += 4) {
    let row = '';
    for (let x = sx; x < sx + w; x += 4) {
      if (x < 0 || x >= png.width || y < 0 || y >= png.height) {
        row += ' ';
        continue;
      }
      const alpha = png.data[(y * png.width + x) * 4 + 3];
      if (alpha === 0) {
        row += ' ';
      } else {
        const val = png.data[(y * png.width + x) * 4]; // red channel
        row += chars[Math.floor((val / 255) * 9)];
      }
    }
    out += row + '\n';
  }
  return out;
}

console.log("IDLE DOWN (345, 220):");
console.log(printAscii(345, 220, 110, 160));

console.log("WALK DOWN 0 (165, 418):");
console.log(printAscii(165, 418, 110, 160));

console.log("WALK DOWN 1 (165+120, 418):");
console.log(printAscii(285, 418, 110, 160));

console.log("WALK DOWN 5 (165+120*5, 418):");
console.log(printAscii(765, 418, 110, 160));
