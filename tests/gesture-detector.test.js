import { countFingers, isFist } from '../src/input/gesture-detector.js';
import { assertEqual } from './test-utils.js';

export function testCountFingersOpenHand() {
  const openHand = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }));
  openHand[4].x = 0.1; openHand[3].x = 0.2;
  openHand[8].y = 0.1; openHand[6].y = 0.3;
  openHand[12].y = 0.1; openHand[10].y = 0.3;
  openHand[16].y = 0.1; openHand[14].y = 0.3;
  openHand[20].y = 0.1; openHand[18].y = 0.3;
  assertEqual(countFingers(openHand), 5, 'open hand counts 5');
}

export function testIsFistFalse() {
  const flat = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }));
  assertEqual(isFist(flat), false, 'flat hand is not fist');
}
