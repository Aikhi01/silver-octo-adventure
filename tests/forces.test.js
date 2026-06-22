import { computeAttraction, computeDamping, integrate } from '../src/particles/forces.js';
import { assertEqual, assertTrue } from './test-utils.js?v=2';

export function testComputeAttraction() {
  const particle = { x: 0, y: 0, vx: 0, vy: 0, targetX: 100, targetY: 0 };
  const gesture = { active: true, x: 0, y: 0, radius: 200, strength: 0.1 };
  computeAttraction(particle, gesture);
  assertTrue(Math.abs(particle.vx) < 0.001, 'particle should not move when gesture is at same position');
}

export function testInactiveGesture() {
  const particle = { x: 50, y: 50, vx: 1, vy: 2, targetX: 100, targetY: 100 };
  const gesture = { active: false, x: 0, y: 0, radius: 200, strength: 0.1 };
  computeAttraction(particle, gesture);
  assertEqual(particle.vx, 1, 'vx unchanged when gesture inactive');
  assertEqual(particle.vy, 2, 'vy unchanged when gesture inactive');
}

export function testOutOfRadius() {
  const particle = { x: 500, y: 0, vx: 0, vy: 0, targetX: 100, targetY: 0 };
  const gesture = { active: true, x: 0, y: 0, radius: 200, strength: 0.1 };
  computeAttraction(particle, gesture);
  assertEqual(particle.vx, 0, 'vx should be zero when particle out of radius');
  assertEqual(particle.vy, 0, 'vy should be zero when particle out of radius');
}

export function testActiveAttraction() {
  const particle = { x: 1, y: 0, vx: 0, vy: 0, targetX: 100, targetY: 0 };
  const gesture = { active: true, x: 0, y: 0, radius: 200, strength: 0.1 };
  computeAttraction(particle, gesture);
  assertTrue(particle.vx > 0.001, 'vx should increase toward target when gesture active and within radius');
}

export function testComputeDamping() {
  const particle = { vx: 10, vy: 10, vz: 10 };
  computeDamping(particle, 0.9);
  assertEqual(particle.vx, 9, 'damping x');
  assertEqual(particle.vy, 9, 'damping y');
  assertEqual(particle.vz, 9, 'damping z');
}

export function testIntegrate() {
  const particle = { x: 1, y: 2, z: 3, vx: 4, vy: 5, vz: 6 };
  integrate(particle);
  assertEqual(particle.x, 5, 'integrate x');
  assertEqual(particle.y, 7, 'integrate y');
  assertEqual(particle.z, 9, 'integrate z');
}

export function testDampingEdgeCases() {
  const p1 = { vx: 5, vy: 5, vz: 5 };
  computeDamping(p1, 0);
  assertEqual(p1.vx, 0, 'damping 0 zeroes vx');
  assertEqual(p1.vy, 0, 'damping 0 zeroes vy');
  assertEqual(p1.vz, 0, 'damping 0 zeroes vz');

  const p2 = { vx: 5, vy: 5, vz: 5 };
  computeDamping(p2, 1);
  assertEqual(p2.vx, 5, 'damping 1 leaves vx unchanged');
  assertEqual(p2.vy, 5, 'damping 1 leaves vy unchanged');
  assertEqual(p2.vz, 5, 'damping 1 leaves vz unchanged');
}
