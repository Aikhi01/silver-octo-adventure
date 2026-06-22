export function generateDove(count) {
  if (count <= 0) return [];
  if (count === 1) return [{ x: 50, y: 0, z: 0 }];
  const WING_START = 0.25;
  const TAIL_START = 0.6;
  const TAIL_END = 0.85;
  const points = [];
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const angle = t * Math.PI * 2;
    const bodyX = 50 * Math.cos(angle);
    const bodyY = 30 * Math.sin(angle);
    let x = bodyX;
    let y = bodyY;
    if (t < WING_START) {
      x += 30 * Math.sin(t * Math.PI * 4);
      y -= 10;
    } else if (t > TAIL_START && t < TAIL_END) {
      x += 20 * Math.sin((t - TAIL_START) * Math.PI * 4);
      y += 15;
    }
    points.push({ x, y, z: 0 });
  }
  return points;
}
