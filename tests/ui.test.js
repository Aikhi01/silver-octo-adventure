import { modeName, gestureText } from '../src/ui/gesture-hint.js';
import { createUI } from '../src/ui/ui-controls.js';
import { assertEqual } from './test-utils.js';

export function testModeName() {
  assertEqual(modeName('heart'), '心形', 'heart name');
  assertEqual(modeName('unknown'), 'unknown', 'fallback name');
}

export function testGestureText() {
  assertEqual(gestureText({ active: false }), '无', 'inactive gesture');
  assertEqual(gestureText({ active: true, isFist: true }), '握拳（全部图片）', 'fist');
  assertEqual(gestureText({ active: true, fingerCount: 2 }), '2 指', 'two fingers');
}

export function testCreateUI() {
  const container = document.createElement('div');
  const ui = createUI(container, {});
  if (!container.querySelector('#upload1')) throw new Error('missing #upload1');
  if (!container.querySelector('#upload2')) throw new Error('missing #upload2');
  if (!container.querySelector('#particleCount')) throw new Error('missing #particleCount');
  if (!container.querySelector('#modeDisplay')) throw new Error('missing #modeDisplay');
  if (!container.querySelector('#gestureDisplay')) throw new Error('missing #gestureDisplay');
  if (!container.querySelector('#cameraDisplay')) throw new Error('missing #cameraDisplay');
  ui.destroy();
}

export function testCreateUIDestroy() {
  const container = document.createElement('div');
  const ui = createUI(container, {});
  ui.destroy();
  if (container.innerHTML !== '') throw new Error('container not empty after destroy');
}
