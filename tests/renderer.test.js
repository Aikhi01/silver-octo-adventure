import { createRenderer } from '../src/webgl/renderer.js?v=4';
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

export function testRendererTrailFBOs() {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  Object.defineProperty(canvas, 'clientWidth', { value: 100, writable: true });
  Object.defineProperty(canvas, 'clientHeight', { value: 100, writable: true });
  const renderer = createRenderer(canvas, { trail: true });

  // Before any render, trail state should show no FBOs
  let state = renderer.getTrailState();
  assertTrue(state.enabled === true, 'trail state reports enabled');
  assertTrue(state.fboSize.width === 0, 'FBOs not yet created');

  // Render with empty particles should initialize FBOs without throwing
  renderer.render([]);
  assertTrue(typeof renderer.render === 'function', 'renderer render works with trail FBOs');

  // After first render, FBOs should exist and match canvas physical size
  state = renderer.getTrailState();
  assertTrue(state.fboSize.width === 100, 'FBO width matches canvas physical width');
  assertTrue(state.fboSize.height === 100, 'FBO height matches canvas physical height');

  // Render with non-empty particles should not throw and should ping-pong FBOs
  const before = renderer.getTrailState();
  renderer.render([{ x: 0, y: 0, size: 5, r: 1, g: 1, b: 1, a: 1 }]);
  const after = renderer.getTrailState();
  assertTrue(after.readFboIndex !== before.readFboIndex, 'read FBO swapped after render');
  assertTrue(after.writeFboIndex !== before.writeFboIndex, 'write FBO swapped after render');
  assertTrue(after.readFboIndex === before.writeFboIndex, 'previous write becomes read');
}

export function testRendererTrailDPR2() {
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 200;
  Object.defineProperty(canvas, 'clientWidth', { value: 100, writable: true });
  Object.defineProperty(canvas, 'clientHeight', { value: 100, writable: true });
  const renderer = createRenderer(canvas, { trail: true });

  // Render with non-empty particles at DPR=2 should not throw
  renderer.render([{ x: 0, y: 0, size: 5, r: 1, g: 1, b: 1, a: 1 }]);
  const state = renderer.getTrailState();
  assertTrue(state.fboSize.width === 200, 'FBO width matches canvas physical width at DPR=2');
  assertTrue(state.fboSize.height === 200, 'FBO height matches canvas physical height at DPR=2');
}
