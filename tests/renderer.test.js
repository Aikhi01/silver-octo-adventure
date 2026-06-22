import { createRenderer } from '../src/webgl/renderer.js';
import { assertTrue } from './test-utils.js';

export function testCreateRenderer() {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const renderer = createRenderer(canvas);
  assertTrue(typeof renderer.render === 'function', 'renderer has render');
  assertTrue(typeof renderer.resize === 'function', 'renderer has resize');
}
