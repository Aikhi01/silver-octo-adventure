export function generateDove(count) {
  const points = [];
  for (let i = 0; i < count; i++) {
    const t = i / count;
    // Body: ellipsoid
    const bodyX = 55 * Math.cos(t * Math.PI * 2);
    const bodyY = 30 * Math.sin(t * Math.PI * 2);
    // Wings: two arcs above body
    let wingX = 0;
    let wingY = 0;
    if (t < 0.5) {
      const wt = t * 2;
      wingX = -30 - 50 * Math.cos(wt * Math.PI);
      wingY = -20 - 30 * Math.sin(wt * Math.PI);
    } else {
      const wt = (t - 0.5) * 2;
      wingX = 30 + 50 * Math.cos(wt * Math.PI);
      wingY = -20 - 30 * Math.sin(wt * Math.PI);
    }
    // Tail: V shape at back
    let tailX = 0;
    let tailY = 0;
    if (t > 0.75) {
      const tt = (t - 0.75) * 4;
      tailX = (tt - 0.5) * 40;
      tailY = 30 + tt * 25;
    }
    // Beak at front
    let beakX = 0;
    let beakY = 0;
    if (t < 0.1) {
      const bt = t / 0.1;
      beakX = 55 + bt * 20;
      beakY = -5 + bt * 5;
    }
    // Blend body and features based on region
    let x = bodyX;
    let y = bodyY;
    if (t > 0.15 && t < 0.65) {
      x = wingX * 0.7 + bodyX * 0.3;
      y = wingY * 0.7 + bodyY * 0.3;
    } else if (t >= 0.75) {
      x = tailX * 0.6 + bodyX * 0.4;
      y = tailY * 0.6 + bodyY * 0.4;
    } else if (t < 0.1) {
      x = beakX * 0.5 + bodyX * 0.5;
      y = beakY * 0.5 + bodyY * 0.5;
    }
    points.push({ x, y, z: 0 });
  }
  return points;
}
