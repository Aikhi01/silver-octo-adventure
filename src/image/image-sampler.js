export function sampleImage(canvas, step = 4, maxCount = 20000) {
  if (step <= 0) throw new Error('step must be positive');
  // Note: cross-origin images may throw SecurityError when calling getImageData
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const points = [];
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (points.length >= maxCount) return points;
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];
      if (a < 10) continue;
      points.push({
        x: x - width / 2,
        y: -(y - height / 2),
        z: 0,
        r: r / 255,
        g: g / 255,
        b: b / 255,
        a: a / 255,
      });
    }
  }
  return points;
}
