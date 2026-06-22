import { createState, MODES } from '../src/state.js';
import { assertEqual, assertTrue } from './test-utils.js?v=2';

export function testCreateState() {
  const state = createState();
  assertEqual(state.mode, 'galaxy', 'default mode');
  assertEqual(state.particles.length, 0, 'no particles initially');
  assertTrue(Array.isArray(state.targets.galaxy), 'galaxy targets array');
}

export function testSetMode() {
  const state = createState();
  state.setMode('heart');
  assertEqual(state.mode, 'heart', 'mode updated');
}

export function testSetGesture() {
  const state = createState();
  state.setGesture({ x: 10, y: 20, fingerCount: 2 });
  assertEqual(state.gesture.x, 10, 'gesture x updated');
  assertEqual(state.gesture.y, 20, 'gesture y updated');
  assertEqual(state.gesture.fingerCount, 2, 'gesture fingerCount updated');
  assertEqual(state.gesture.active, false, 'gesture active preserved');
  assertEqual(state.gesture.isFist, false, 'gesture isFist preserved');
}

export function testSetModeInvalid() {
  const state = createState();
  let threw = false;
  try {
    state.setMode('invalid');
  } catch (e) {
    threw = true;
    assertEqual(e.message, 'Invalid mode: invalid', 'error message');
  }
  assertTrue(threw, 'throws on invalid mode');
}
