import { sampleImage } from '../src/image/image-sampler.js';
import { assertEqual } from './test-utils.js';

export function testSampleImage() {
  const canvas = document.createElement('canvas');
  canvas.width = 8;
  canvas.height = 8;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'red';
  ctx.fillRect(0, 0, 8, 8);
  const points = sampleImage(canvas, 4);
  assertEqual(points.length, 4, 'sampled 4 points from 8x8 with step 4');
  assertEqual(points[0].r, 1, 'red channel normalized');
}
