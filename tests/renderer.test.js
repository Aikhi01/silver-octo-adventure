import { createRenderer } from '../src/webgl/renderer.js?v=2';
import { assertTrue, assertThrows } from './test-utils.js?v=2';

export function testCreateRenderer() {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const renderer = createRenderer(canvas);
  assertTrue(typeof renderer.render === 'function', 'renderer has render');
  assertTrue(typeof renderer.resize === 'function', 'renderer has resize');
}

export function testCreateRendererThrowsOnNullCanvas() {
  assertThrows(() => createRenderer(null), TypeError, 'Expected canvas element');
}

export function testCreateRendererWithTrailDisabled() {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const renderer = createRenderer(canvas, { trail: false });
  assertTrue(typeof renderer.render === 'function', 'renderer has render');
  assertTrue(typeof renderer.resize === 'function', 'renderer has resize');
}

export function testRendererTrailOption() {
  const canvas = document.createElement('canvas');
  const renderer = createRenderer(canvas, { trail: true });
  assertTrue(typeof renderer.render === 'function', 'renderer supports trail option');
}
