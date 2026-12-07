import { Image } from '../lib/index.js';

const width = 8;
const height = 8;
const data = new Uint8Array(width * height);
for (let i = 0; i < data.length; i++) data[i] = 80 + ((i * 3) % 50);
const plate = new Image(width, height, { colorModel: 'GREY', data });
const lifted = plate.liftEdge({ sigma: 1, size: 3 });
for (let row = 0; row < height; row++) {
  const cells = [];
  for (let column = 0; column < width; column++) {
    cells.push(String(lifted.getValue(column, row, 0)));
  }
  console.log(cells.join(' '));
}
