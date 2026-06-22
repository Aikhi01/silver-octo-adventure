function createParticle() {
  return {
    x: (Math.random() - 0.5) * 800,
    y: (Math.random() - 0.5) * 800,
    z: (Math.random() - 0.5) * 200,
    vx: 0, vy: 0, vz: 0,
    targetX: 0, targetY: 0, targetZ: 0,
    r: 1, g: 1, b: 1, a: 1,
    size: 2,
  };
}

export function createParticleSystem(count) {
  if (count <= 0 || Number.isNaN(count)) {
    return {
      particles: [],
      resize(count) {
        while (this.particles.length < count) {
          this.particles.push(createParticle());
        }
        this.particles.length = count;
      },
      setTargets(targets) {
        if (targets.length === 0) return;
        for (let i = 0; i < this.particles.length; i++) {
          const p = this.particles[i];
          const t = targets[i % targets.length];
          p.targetX = t.x;
          p.targetY = t.y;
          p.targetZ = t.z ?? 0;
          if (t.r !== undefined) {
            p.r = t.r;
            p.g = t.g;
            p.b = t.b;
            p.a = t.a;
          }
        }
      },
    };
  }
  const particles = [];
  for (let i = 0; i < count; i++) {
    particles.push(createParticle());
  }
  return {
    particles,
    resize(count) {
      while (this.particles.length < count) {
        this.particles.push(createParticle());
      }
      this.particles.length = count;
    },
    setTargets(targets) {
      if (targets.length === 0) return;
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        const t = targets[i % targets.length];
        p.targetX = t.x;
        p.targetY = t.y;
        p.targetZ = t.z ?? 0;
        if (t.r !== undefined) {
          p.r = t.r;
          p.g = t.g;
          p.b = t.b;
          p.a = t.a;
        }
      }
    },
  };
}
