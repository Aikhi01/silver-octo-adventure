import {
  generateHeart,
  generateRose,
  generateSphere,
  generateVortex,
  generateGalaxy,
} from '../src/shapes/shape-generators.js';
import { generateDove } from '../src/shapes/dove-path.js';
import { assertEqual, assertTrue } from './test-utils.js?v=2';

export function testGenerateHeart() {
  const points = generateHeart(100);
  assertEqual(points.length, 100, 'heart point count');
  assertTrue(points[0].x >= -20 && points[0].x <= 20, 'heart x range');
}

export function testGenerateHeartEdgeCases() {
  assertEqual(generateHeart(0).length, 0, 'heart count=0');
  assertEqual(generateHeart(1).length, 1, 'heart count=1');
}

export function testGenerateRose() {
  const points = generateRose(100, 5);
  assertEqual(points.length, 100, 'rose point count');
}

export function testGenerateSphere() {
  const points = generateSphere(200);
  assertEqual(points.length, 200, 'sphere point count');
  for (const p of points) {
    const r = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z);
    assertTrue(Math.abs(r - 100) < 1, 'sphere radius ~100');
  }
}

export function testGenerateSphereEdgeCases() {
  assertEqual(generateSphere(0).length, 0, 'sphere count=0');
  assertEqual(generateSphere(1).length, 0, 'sphere count=1');
}

export function testGenerateVortex() {
  const points = generateVortex(200);
  assertEqual(points.length, 200, 'vortex point count');
  for (let i = 1; i < points.length; i++) {
    const rPrev = Math.sqrt(points[i - 1].x * points[i - 1].x + points[i - 1].y * points[i - 1].y);
    const rCurr = Math.sqrt(points[i].x * points[i].x + points[i].y * points[i].y);
    assertTrue(rCurr >= rPrev - 0.001, 'vortex radius increases with index');
  }
}

export function testGenerateDove() {
  const points = generateDove(200);
  assertEqual(points.length, 200, 'dove point count');
  let hasNegativeY = false;
  for (const p of points) {
    if (p.y < 0) {
      hasNegativeY = true;
      break;
    }
  }
  assertTrue(hasNegativeY, 'dove y range includes negative values (wings above body)');
}

export function testGenerateDoveCount100() {
  const points = generateDove(100);
  assertEqual(points.length, 100, 'dove point count');
}

export function testGenerateDoveEdgeCases() {
  assertEqual(generateDove(0).length, 0, 'dove count=0');
  assertEqual(generateDove(1).length, 1, 'dove count=1');
  assertEqual(generateDove(-5).length, 0, 'dove count=-5');
}

export function testGenerateGalaxy() {
  const points = generateGalaxy(300, 3);
  assertEqual(points.length, 900, 'galaxy point count');
}
