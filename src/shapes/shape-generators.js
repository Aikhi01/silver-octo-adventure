export function generateHeart(count) {
  if (count <= 0) return [];
  const points = [];
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    points.push({ x: x * 8, y: -y * 8, z: 0 });
  }
  return points;
}

export function generateRose(count, petals = 5) {
  if (count <= 0) return [];
  const points = [];
  for (let i = 0; i < count; i++) {
    const theta = (i / count) * Math.PI * 2;
    const r = 100 * Math.cos(petals * theta);
    points.push({ x: Math.abs(r) * Math.cos(theta), y: Math.abs(r) * Math.sin(theta), z: 0 });
  }
  return points;
}

export function generateSphere(count) {
  if (count <= 0 || count === 1) return [];
  const points = [];
  const phi = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = phi * i;
    points.push({
      x: radius * Math.cos(theta) * 100,
      y: y * 100,
      z: radius * Math.sin(theta) * 100,
    });
  }
  return points;
}

export function generateVortex(count) {
  if (count <= 0) return [];
  const points = [];
  for (let i = 0; i < count; i++) {
    const t = (i / count) * 10 * Math.PI;
    const r = 10 + (i / count) * 150;
    points.push({
      x: r * Math.cos(t),
      y: r * Math.sin(t),
      z: (i / count - 0.5) * 100,
    });
  }
  return points;
}

export function generateGalaxy(pointsPerArm, arms) {
  const points = [];
  const total = pointsPerArm * arms;
  for (let i = 0; i < total; i++) {
    const armIndex = i % arms;
    const armT = Math.floor(i / arms) / pointsPerArm;
    const angle = armT * Math.PI * 4 + (armIndex / arms) * Math.PI * 2;
    const r = armT * 250;
    const z = (((i * 9301 + 49297) % 233280) / 233280 - 0.5) * 40;
    points.push({
      x: r * Math.cos(angle),
      y: r * Math.sin(angle),
      z,
    });
  }
  return points;
}
