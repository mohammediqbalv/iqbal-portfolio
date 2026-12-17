const fs = require('fs');
const { PNG } = require('pngjs');

const buf = fs.readFileSync('src/assets/character-sheet.png');
const png = PNG.sync.read(buf);

const width = png.width;
const height = png.height;
const visited = new Uint8Array(width * height);
const boxes = [];

function getAlpha(x, y) {
  if (x < 0 || x >= width || y < 0 || y >= height) return 0;
  return png.data[(y * width + x) * 4 + 3];
}

for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const idx = y * width + x;
    if (visited[idx] || getAlpha(x, y) === 0) continue;

    // BFS
    const q = [[x, y]];
    visited[idx] = 1;
    let minX = x, maxX = x, minY = y, maxY = y;

    while (q.length > 0) {
      const [cx, cy] = q.pop();
      if (cx < minX) minX = cx;
      if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy;
      if (cy > maxY) maxY = cy;

      const neighbors = [
        [cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1],
        [cx - 1, cy - 1], [cx + 1, cy + 1], [cx - 1, cy + 1], [cx + 1, cy - 1]
      ];

      for (const [nx, ny] of neighbors) {
        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
        const nidx = ny * width + nx;
        if (!visited[nidx] && getAlpha(nx, ny) > 0) {
          visited[nidx] = 1;
          q.push([nx, ny]);
        }
      }
    }

    if (maxX - minX > 10 && maxY - minY > 10) { // filter out small dust
      boxes.push({ x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 });
    }
  }
}

// Group boxes by Y to find rows
boxes.sort((a, b) => a.y - b.y);

let currentY = -100;
let row = [];
const rows = [];

for (const box of boxes) {
  if (box.y > currentY + 40) { // new row
    if (row.length > 0) {
      row.sort((a, b) => a.x - b.x);
      rows.push(row);
    }
    row = [];
    currentY = box.y;
  }
  row.push(box);
}
if (row.length > 0) {
  row.sort((a, b) => a.x - b.x);
  rows.push(row);
}

rows.forEach((r, i) => {
  console.log(`Row ${i}:`);
  r.forEach(b => console.log(`  x: ${b.x}, y: ${b.y}, w: ${b.w}, h: ${b.h}`));
});
