import { modeName, gestureText } from '../src/ui/gesture-hint.js';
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
