import { createCanvas2DFallback } from '../src/webgl/canvas2d-fallback.js';
import { assertTrue, assertThrows } from './test-utils.js';

export function testCreateFallback() {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const fallback = createCanvas2DFallback(canvas);
  assertTrue(typeof fallback.render === 'function', 'fallback has render');
  assertTrue(typeof fallback.resize === 'function', 'fallback has resize');
}

export function testCreateFallbackThrowsOnNullCanvas() {
  assertThrows(() => createCanvas2DFallback(null), TypeError, 'Expected canvas element');
}

export function testCreateFallbackRenderEmpty() {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const fallback = createCanvas2DFallback(canvas);
  fallback.resize();
  fallback.render([]);
}
