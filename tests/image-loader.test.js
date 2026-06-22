import { imageToCanvas, loadImageFromFile, setupDragDrop } from '../src/image/image-loader.js';
import { assertEqual, assertTrue } from './test-utils.js?v=2';

const TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

function createLoadedImage(width, height) {
  return new Promise((resolve) => {
    const img = new Image(width, height);
    img.onload = () => resolve(img);
    img.src = TINY_PNG;
  });
}

export async function testLoadImageFromFileInvalidInput() {
  let rejected = false;
  let errorType = null;
  try {
    await loadImageFromFile(null);
  } catch (e) {
    rejected = true;
    errorType = e.constructor;
  }
  assertEqual(rejected, true, 'should reject for null input');
  assertEqual(errorType, TypeError, 'should reject with TypeError');
}

export async function testImageToCanvas() {
  const img = await createLoadedImage(100, 50);
  const canvas = imageToCanvas(img, 5000);
  assertEqual(canvas.width, 100, 'canvas width');
  assertEqual(canvas.height, 50, 'canvas height');
}

export async function testImageToCanvasDownscale() {
  const img = await createLoadedImage(200, 100);
  const canvas = imageToCanvas(img, 5000);
  assertEqual(canvas.width <= 100, true, 'width downscaled');
  assertEqual(canvas.height <= 50, true, 'height downscaled');
}

export function testImageToCanvasUnloaded() {
  const img = new Image();
  let threw = false;
  let errorMessage = '';
  try {
    imageToCanvas(img);
  } catch (e) {
    threw = true;
    errorMessage = e.message;
  }
  assertEqual(threw, true, 'should throw for unloaded image');
  assertEqual(errorMessage, 'Image not loaded', 'error message');
}
