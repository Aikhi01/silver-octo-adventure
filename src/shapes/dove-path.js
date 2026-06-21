export function generateDove(count) {
  const points = [];
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    const bodyX = 80 * Math.cos(t);
    const bodyY = 50 * Math.sin(t);
    const wingOffset = i < count / 2 ? -30 : 30;
    points.push({
      x: bodyX + wingOffset * 0.5,
      y: bodyY + wingOffset * 0.3,
      z: 0,
    });
  }
  return points;
}
