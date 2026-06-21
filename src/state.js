export const MODES = {
  GALAXY: 'galaxy',
  HEART: 'heart',
  ROSE: 'rose',
  DOVE: 'dove',
  SPHERE: 'sphere',
  VORTEX: 'vortex',
  IMAGE1: 'image1',
  IMAGE2: 'image2',
  ALL: 'all',
};

export function createState() {
  return {
    mode: MODES.GALAXY,
    particles: [],
    targets: {
      galaxy: [],
      heart: [],
      rose: [],
      dove: [],
      sphere: [],
      vortex: [],
      image1: [],
      image2: [],
      all: [],
    },
    gesture: {
      active: false,
      x: 0,
      y: 0,
      fingerCount: 0,
      isFist: false,
    },
    config: {
      particleCount: 10000,
      attractionRadius: 200,
      attractionStrength: 0.08,
      damping: 0.92,
    },
    setMode(mode) {
      if (!Object.values(MODES).includes(mode)) {
        throw new Error(`Invalid mode: ${mode}`);
      }
      this.mode = mode;
    },
    setGesture(gesture) {
      this.gesture = { ...this.gesture, ...gesture };
    },
  };
}
