import { sampleImage } from '../src/image/image-sampler.js';
import { assertEqual, assertApprox, assertTrue } from './test-utils.js?v=2';

export function testSampleImage() {
  const canvas = document.createElement('canvas');
  canvas.width = 8;
  canvas.height = 8;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'red';
  ctx.fillRect(0, 0, 8, 8);
  const points = sampleImage(canvas, 4);
  assertEqual(points.length, 4, 'sampled 4 points from 8x8 with step 4');
  assertApprox(points[0].r, 1, 1e-6, 'red channel normalized');
  assertApprox(points[0].g, 0, 1e-6, 'green channel normalized');
  assertApprox(points[0].b, 0, 1e-6, 'blue channel normalized');
}

export function testSampleImageAlphaExclusion() {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 4;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 4, 4);
  ctx.fillStyle = 'red';
  ctx.fillRect(2, 0, 2, 4);
  const points = sampleImage(canvas, 1);
  assertEqual(points.length, 8, 'only red half yields 8 points');
  for (const p of points) {
    assertTrue(p.r > 0.5, 'point should be red');
  }
}

export function testSampleImageMaxCount() {
  const canvas = document.createElement('canvas');
  canvas.width = 8;
  canvas.height = 8;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'red';
  ctx.fillRect(0, 0, 8, 8);
  const points = sampleImage(canvas, 1, 2);
  assertEqual(points.length, 2, 'maxCount=2 should return only 2 points');
}

export function testSampleImageCoordinates() {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 4;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'red';
  ctx.fillRect(0, 0, 4, 4);
  const points = sampleImage(canvas, 2);
  assertEqual(points.length, 4, '4x4 with step 2 yields 4 points');
  // first point at x=0, y=0 -> centered: x = 0 - 2 = -2, y = -(0 - 2) = 2
  assertApprox(points[0].x, -2, 1e-6, 'first point x coordinate');
  assertApprox(points[0].y, 2, 1e-6, 'first point y coordinate');
}

export function testSampleImageInvalidStep() {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 4;
  let threw = false;
  try {
    sampleImage(canvas, 0);
  } catch (e) {
    threw = true;
    assertTrue(e.message.includes('step must be positive'), 'error message mentions step must be positive');
  }
  assertTrue(threw, 'step=0 should throw');
}
