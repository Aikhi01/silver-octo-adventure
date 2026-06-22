export function createCanvas2DFallback(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      ctx.scale(dpr, dpr);
    },
    render(particles) {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      const cx = canvas.clientWidth / 2;
      const cy = canvas.clientHeight / 2;
      for (const p of particles) {
        ctx.fillStyle = `rgba(${Math.floor(p.r * 255)},${Math.floor(p.g * 255)},${Math.floor(p.b * 255)},${p.a})`;
        ctx.beginPath();
        ctx.arc(cx + p.x, cy + p.y, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
}
