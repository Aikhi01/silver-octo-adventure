import { applyModeFromGesture } from '../src/main.js';
import { MODES } from '../src/state.js';
import { assertEqual } from './test-utils.js';

export function testApplyModeFromGesture() {
  assertEqual(applyModeFromGesture({ active: true, isFist: true }), MODES.ALL, 'fist -> all');
  assertEqual(applyModeFromGesture({ active: true, fingerCount: 1 }), MODES.HEART, '1 finger -> heart');
  assertEqual(applyModeFromGesture({ active: true, fingerCount: 5 }), MODES.IMAGE2, '5 fingers -> image2');
  assertEqual(applyModeFromGesture({ active: false }), null, 'inactive -> no change');
}
