import { computeAttraction, computeDamping } from '../src/particles/forces.js';
import { assertEqual, assertTrue } from './test-utils.js';

export function testComputeAttraction() {
  const particle = { x: 0, y: 0, vx: 0, vy: 0, targetX: 100, targetY: 0 };
  const gesture = { active: true, x: 0, y: 0, radius: 200, strength: 0.1 };
  computeAttraction(particle, gesture);
  assertTrue(Math.abs(particle.vx) < 0.001, 'particle should not move when gesture is at same position');
}

export function testComputeDamping() {
  const particle = { vx: 10, vy: 10, vz: 10 };
  computeDamping(particle, 0.9);
  assertEqual(particle.vx, 9, 'damping x');
  assertEqual(particle.vy, 9, 'damping y');
  assertEqual(particle.vz, 9, 'damping z');
}
