import {
  generateHeart,
  generateRose,
  generateSphere,
  generateVortex,
  generateGalaxy,
} from '../src/shapes/shape-generators.js';
import { assertEqual, assertTrue } from './test-utils.js';

export function testGenerateHeart() {
  const points = generateHeart(100);
  assertEqual(points.length, 100, 'heart point count');
  assertTrue(points[0].x >= -20 && points[0].x <= 20, 'heart x range');
}

export function testGenerateRose() {
  const points = generateRose(100, 5);
  assertEqual(points.length, 100, 'rose point count');
}

export function testGenerateGalaxy() {
  const points = generateGalaxy(300, 3);
  assertEqual(points.length, 900, 'galaxy point count');
}
