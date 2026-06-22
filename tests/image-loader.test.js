import { imageToCanvas, loadImageFromFile, setupDragDrop } from '../src/image/image-loader.js';
import { assertEqual, assertTrue } from './test-utils.js';

export function testImageToCanvas() {
  const img = new Image(100, 50);
  const canvas = imageToCanvas(img, 5000);
  assertEqual(canvas.width, 100, 'canvas width');
  assertEqual(canvas.height, 50, 'canvas height');
}

export function testImageToCanvasDownscale() {
  const img = new Image(200, 100);
  const canvas = imageToCanvas(img, 5000);
  assertEqual(canvas.width <= 100, true, 'width downscaled');
  assertEqual(canvas.height <= 50, true, 'height downscaled');
}
