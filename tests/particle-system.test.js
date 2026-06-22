import { createParticleSystem } from '../src/particles/particle-system.js';
import { assertEqual, assertTrue, assertApprox } from './test-utils.js';

export function testCreateParticleSystem() {
  const system = createParticleSystem(100);
  assertEqual(system.particles.length, 100, 'particle count');
  assertTrue(system.particles[0].x !== undefined, 'particle has x');
}

export function testSetTargets() {
  const system = createParticleSystem(10);
  system.setTargets([{ x: 1, y: 2, z: 3, r: 0.1, g: 0.2, b: 0.3, a: 0.4 }]);
  const p = system.particles[0];
  assertEqual(p.targetX, 1, 'targetX');
  assertEqual(p.targetY, 2, 'targetY');
  assertEqual(p.targetZ, 3, 'targetZ');
  assertApprox(p.r, 0.1, 1e-6, 'r');
}

export function testResize() {
  const system = createParticleSystem(5);
  system.resize(10);
  assertEqual(system.particles.length, 10, 'resize up');
  system.resize(3);
  assertEqual(system.particles.length, 3, 'resize down');
}
