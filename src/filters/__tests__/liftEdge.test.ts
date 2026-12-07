import { expect, test } from 'vitest';

import { Image } from '../../Image.ts';
import { liftEdge } from '../liftEdge.ts';

const expectedLiftedData = [
  [65, 70, 73, 76, 79, 82, 85, 89],
  [110, 117, 124, 127, 130, 133, 136, 140],
  [152, 61, 70, 73, 76, 79, 82, 87],
  [94, 105, 118, 125, 128, 131, 134, 138],
  [138, 149, 62, 71, 74, 77, 80, 85],
  [85, 97, 112, 123, 126, 129, 132, 136],
  [136, 147, 60, 69, 72, 75, 78, 83],
  [82, 94, 110, 120, 123, 126, 129, 134],
];

function createPlate(): Image {
  const width = 8;
  const height = 8;
  const data = new Uint8Array(width * height);
  for (let i = 0; i < data.length; i++) {
    data[i] = 80 + ((i * 3) % 50);
  }
  return new Image(width, height, { colorModel: 'GREY', data });
}

test('liftEdge with sigma 1 and size 3 matches the work order table', () => {
  const plate = createPlate();

  const lifted = plate.liftEdge({ sigma: 1, size: 3 });

  expect(lifted).toMatchImageData(expectedLiftedData);

  const lines: string[] = [];
  for (let row = 0; row < 8; row++) {
    const cells: string[] = [];
    for (let column = 0; column < 8; column++) {
      cells.push(String(lifted.getValue(column, row, 0)));
    }
    lines.push(cells.join(' '));
  }

  expect(lines.join('\n')).toBe(
    expectedLiftedData.map((row) => row.join(' ')).join('\n'),
  );
});

test('liftEdge does not modify the original plate', () => {
  const plate = createPlate();
  const originalData = plate.getRawImage().data.slice();

  plate.liftEdge({ sigma: 1, size: 3 });

  expect(plate.getRawImage().data).toStrictEqual(originalData);

  const { min, max } = plate.minMax();

  expect(min[0]).toBe(80);
  expect(max[0]).toBe(129);
});

test('liftEdge function and Image method produce the same result and support out', () => {
  const plate = createPlate();
  const methodResult = plate.liftEdge({ sigma: 1, size: 3 });

  const functionResult = liftEdge(plate, { sigma: 1, size: 3 });

  expect(functionResult).toMatchImage(methodResult);

  const out = new Image(8, 8, { colorModel: 'GREY' });
  const returned = liftEdge(plate, { sigma: 1, size: 3, out });

  expect(returned).toBe(out);
  expect(out).toMatchImageData(expectedLiftedData);
});
