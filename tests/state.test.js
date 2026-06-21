import { createState, MODES } from '../src/state.js';
import { assertEqual, assertTrue } from './test-utils.js';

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
