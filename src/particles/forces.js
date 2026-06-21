export function computeAttraction(particle, gesture) {
  if (!gesture.active) return;
  const dx = gesture.x - particle.x;
  const dy = gesture.y - particle.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist > gesture.radius || dist < 0.001) return;
  const force = (1 - dist / gesture.radius) * gesture.strength;
  const tdx = particle.targetX - particle.x;
  const tdy = particle.targetY - particle.y;
  const tDist = Math.sqrt(tdx * tdx + tdy * tdy) + 0.001;
  particle.vx += (tdx / tDist) * force;
  particle.vy += (tdy / tDist) * force;
}

export function computeDamping(particle, damping) {
  particle.vx *= damping;
  particle.vy *= damping;
  particle.vz *= damping;
}

export function integrate(particle) {
  particle.x += particle.vx;
  particle.y += particle.vy;
  particle.z += particle.vz;
}
