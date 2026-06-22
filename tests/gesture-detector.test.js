import { countFingers, isFist, createGestureDetector } from '../src/input/gesture-detector.js';
import { assertEqual } from './test-utils.js';

export function testCountFingersOpenHand() {
  const openHand = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }));
  openHand[3].x = 0.15; openHand[4].x = 0.25;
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

export function testIsFistTrue() {
  const fist = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }));
  // Wrist at origin; all tips closer to wrist than MCPs
  // Index
  fist[5] = { x: 0.1, y: 0.1 };
  fist[8] = { x: 0.05, y: 0.05 };
  // Middle
  fist[9] = { x: 0.1, y: 0.15 };
  fist[12] = { x: 0.05, y: 0.1 };
  // Ring
  fist[13] = { x: 0.1, y: 0.2 };
  fist[16] = { x: 0.05, y: 0.15 };
  // Pinky
  fist[17] = { x: 0.1, y: 0.25 };
  fist[20] = { x: 0.05, y: 0.2 };
  assertEqual(isFist(fist), true, 'fist should be detected');
}

export function testCountFingersTwo() {
  const hand = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }));
  // Wrist at origin
  // Index extended
  hand[5] = { x: 0.1, y: 0.1 };
  hand[8] = { x: 0.2, y: 0.2 };
  // Middle extended
  hand[9] = { x: 0.1, y: 0.15 };
  hand[12] = { x: 0.2, y: 0.3 };
  // Ring folded
  hand[13] = { x: 0.1, y: 0.2 };
  hand[16] = { x: 0.05, y: 0.15 };
  // Pinky folded
  hand[17] = { x: 0.1, y: 0.25 };
  hand[20] = { x: 0.05, y: 0.2 };
  // Thumb folded
  hand[2] = { x: 0.1, y: 0.05 };
  hand[3] = { x: 0.08, y: 0.04 };
  hand[4] = { x: 0.05, y: 0.02 };
  assertEqual(countFingers(hand), 2, 'index and middle extended counts 2');
}

export function testCountFingersLeftHand() {
  const openHand = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }));
  openHand[3].x = -0.15; openHand[4].x = -0.25;
  openHand[8].y = 0.1; openHand[6].y = 0.3;
  openHand[12].y = 0.1; openHand[10].y = 0.3;
  openHand[16].y = 0.1; openHand[14].y = 0.3;
  openHand[20].y = 0.1; openHand[18].y = 0.3;
  assertEqual(countFingers(openHand), 5, 'mirrored open hand counts 5');
}

export function testStopClosesHands() {
  const originalHands = window.Hands;
  const originalCamera = window.Camera;
  let closeCalled = false;
  try {
    window.Hands = function() {
      return {
        setOptions() {},
        onResults() {},
        close() { closeCalled = true; },
      };
    };
    window.Camera = function() {
      return { start() { return Promise.resolve(); }, stop() {} };
    };
    const detector = createGestureDetector(document.createElement('video'), () => {});
    detector.stop();
    assertEqual(closeCalled, true, 'hands.close was called');
  } finally {
    window.Hands = originalHands;
    window.Camera = originalCamera;
  }
}

export function testCreateGestureDetectorMissingGlobals() {
  const originalHands = window.Hands;
  const originalCamera = window.Camera;
  try {
    window.Hands = undefined;
    window.Camera = undefined;
    let threw = false;
    let message = '';
    try {
      createGestureDetector(document.createElement('video'), () => {});
    } catch (e) {
      threw = true;
      message = e.message;
    }
    assertEqual(threw, true, 'should throw when globals missing');
    if (!message.includes('MediaPipe')) {
      throw new Error(`Expected error message to include 'MediaPipe', got: ${message}`);
    }
  } finally {
    window.Hands = originalHands;
    window.Camera = originalCamera;
  }
}
