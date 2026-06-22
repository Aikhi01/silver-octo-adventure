import { createParticleSystem } from '../src/particles/particle-system.js';
import { lerp, easeOutElastic } from '../src/particles/transitions.js';
import { assertEqual, assertTrue, assertApprox } from './test-utils.js?v=2';

export function testCreateParticleSystem() {
  const system = createParticleSystem(100);
  assertEqual(system.particles.length, 100, 'particle count');
  assertTrue(system.particles[0].x !== undefined, 'particle has x');
}

export function testCreateParticleSystemZero() {
  const system = createParticleSystem(0);
  assertEqual(system.particles.length, 0, 'zero count');
  assertTrue(typeof system.resize === 'function', 'has resize');
  assertTrue(typeof system.setTargets === 'function', 'has setTargets');
}

export function testCreateParticleSystemNegative() {
  const system = createParticleSystem(-5);
  assertEqual(system.particles.length, 0, 'negative count');
  assertTrue(typeof system.resize === 'function', 'has resize');
  assertTrue(typeof system.setTargets === 'function', 'has setTargets');
}

export function testCreateParticleSystemNaN() {
  const system = createParticleSystem(NaN);
  assertEqual(system.particles.length, 0, 'NaN count');
  assertTrue(typeof system.resize === 'function', 'has resize');
  assertTrue(typeof system.setTargets === 'function', 'has setTargets');
}

export function testSetTargets() {
  const system = createParticleSystem(10);
  system.setTargets([{ x: 1, y: 2, z: 3, r: 0.1, g: 0.2, b: 0.3, a: 0.4 }]);
  const p = system.particles[0];
  assertEqual(p.targetX, 1, 'targetX');
  assertEqual(p.targetY, 2, 'targetY');
  assertEqual(p.targetZ, 3, 'targetZ');
  assertApprox(p.r, 0.1, 1e-6, 'r');
  assertApprox(p.g, 0.2, 1e-6, 'g');
  assertApprox(p.b, 0.3, 1e-6, 'b');
  assertApprox(p.a, 0.4, 1e-6, 'a');
}

export function testSetTargetsEmpty() {
  const system = createParticleSystem(5);
  const p = system.particles[0];
  assertEqual(p.targetX, 0, 'initial targetX');
  system.setTargets([]);
  assertEqual(p.targetX, 0, 'targetX unchanged after empty setTargets');
}

export function testSetTargetsWrapping() {
  const system = createParticleSystem(5);
  system.setTargets([{ x: 1, y: 2, z: 3 }, { x: 4, y: 5, z: 6 }]);
  assertEqual(system.particles[0].targetX, 1, 'particle 0 targetX');
  assertEqual(system.particles[1].targetX, 4, 'particle 1 targetX');
  assertEqual(system.particles[2].targetX, 1, 'particle 2 targetX wraps');
  assertEqual(system.particles[3].targetX, 4, 'particle 3 targetX wraps');
  assertEqual(system.particles[4].targetX, 1, 'particle 4 targetX wraps');
}

export function testResize() {
  const system = createParticleSystem(5);
  system.resize(10);
  assertEqual(system.particles.length, 10, 'resize up');
  system.resize(3);
  assertEqual(system.particles.length, 3, 'resize down');
}

export function testResizeToZero() {
  const system = createParticleSystem(5);
  system.resize(0);
  assertEqual(system.particles.length, 0, 'resize to zero');
}

export function testResizeNegative() {
  const system = createParticleSystem(5);
  system.resize(-3);
  assertEqual(system.particles.length, 0, 'resize negative');
}

export function testResizeNaN() {
  const system = createParticleSystem(5);
  system.resize(NaN);
  assertEqual(system.particles.length, 0, 'resize NaN');
}

export function testSetTargetsNull() {
  const system = createParticleSystem(5);
  const p = system.particles[0];
  assertEqual(p.targetX, 0, 'initial targetX');
  system.setTargets(null);
  assertEqual(p.targetX, 0, 'targetX unchanged after null setTargets');
}

export function testSetTargetsUndefined() {
  const system = createParticleSystem(5);
  const p = system.particles[0];
  assertEqual(p.targetX, 0, 'initial targetX');
  system.setTargets(undefined);
  assertEqual(p.targetX, 0, 'targetX unchanged after undefined setTargets');
}

export function testSetTargetsMissingZ() {
  const system = createParticleSystem(5);
  system.setTargets([{ x: 1, y: 2 }]);
  const p = system.particles[0];
  assertEqual(p.targetX, 1, 'targetX');
  assertEqual(p.targetY, 2, 'targetY');
  assertEqual(p.targetZ, 0, 'targetZ defaults to 0');
}

export function testSetTargetsMissingColor() {
  const system = createParticleSystem(5);
  system.setTargets([{ x: 1, y: 2, z: 3 }]);
  const p = system.particles[0];
  assertEqual(p.r, 1, 'r default');
  assertEqual(p.g, 1, 'g default');
  assertEqual(p.b, 1, 'b default');
  assertEqual(p.a, 1, 'a default');
}

export function testLerp() {
  assertEqual(lerp(0, 10, 0.5), 5, 'lerp midpoint');
}

export function testEaseOutElastic() {
  assertEqual(easeOutElastic(0), 0, 'easeOutElastic at 0');
  assertEqual(easeOutElastic(1), 1, 'easeOutElastic at 1');
}
