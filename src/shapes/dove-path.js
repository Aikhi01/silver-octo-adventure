export function generateDove(count) {
  if (count <= 0) return [];
  const points = [];
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const angle = t * Math.PI * 2;
    const bodyX = 50 * Math.cos(angle);
    const bodyY = 30 * Math.sin(angle);
    let x = bodyX;
    let y = bodyY;
    if (t < 0.25) {
      x += 30 * Math.sin(t * Math.PI * 4);
      y -= 10;
    } else if (t > 0.6 && t < 0.85) {
      x += 20 * Math.sin((t - 0.6) * Math.PI * 4);
      y += 15;
    }
    points.push({ x, y, z: 0 });
  }
  return points;
}
