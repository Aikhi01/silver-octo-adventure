import { CONFIG } from './config.js';
import { createState, MODES } from './state.js';
import { createParticleSystem } from './particles/particle-system.js';
import { computeAttraction, computeDamping, integrate } from './particles/forces.js';
import { createRenderer } from './webgl/renderer.js';
import { createCanvas2DFallback } from './webgl/canvas2d-fallback.js';
import { createGestureDetector } from './input/gesture-detector.js';
import { loadImageFromFile, imageToCanvas, setupDragDrop } from './image/image-loader.js';
import { sampleImage } from './image/image-sampler.js';
import {
  generateHeart,
  generateRose,
  generateSphere,
  generateVortex,
  generateGalaxy,
} from './shapes/shape-generators.js';
import { generateDove } from './shapes/dove-path.js';
import { createUI } from './ui/ui-controls.js';
import { modeName, gestureText } from './ui/gesture-hint.js';

const gestureMap = {
  1: MODES.HEART,
  2: MODES.ROSE,
  3: MODES.DOVE,
  4: MODES.IMAGE1,
  5: MODES.IMAGE2,
};

export function applyModeFromGesture(gesture) {
  if (!gesture.active) return null;
  if (gesture.isFist) return MODES.ALL;
  return gestureMap[gesture.fingerCount] || null;
}

function init() {
  const canvas = document.getElementById('canvas');
  const uiContainer = document.getElementById('ui');

  const state = createState();
  const system = createParticleSystem(CONFIG.PARTICLE_COUNT_DEFAULT);

  let renderer;
  try {
    renderer = createRenderer(canvas);
  } catch (e) {
    console.warn('WebGL unavailable, falling back to Canvas2D');
    renderer = createCanvas2DFallback(canvas);
    state.config.particleCount = Math.min(state.config.particleCount, 5000);
    system.resize(state.config.particleCount);
  }

  function generateTargets() {
    const n = state.config.particleCount;
    state.targets.galaxy = generateGalaxy(Math.floor(n / CONFIG.GALAXY_ARMS), CONFIG.GALAXY_ARMS);
    state.targets.heart = generateHeart(n);
    state.targets.rose = generateRose(n);
    state.targets.dove = generateDove(n);
    state.targets.sphere = generateSphere(n);
    state.targets.vortex = generateVortex(n);
  }

  function updatePhysics() {
    const g = state.gesture;
    const newMode = applyModeFromGesture(g);
    if (newMode) state.setMode(newMode);
    const targets = state.targets[state.mode] || state.targets.galaxy;
    system.setTargets(targets);
    for (const p of system.particles) {
      computeAttraction(p, g);
      computeDamping(p, state.config.damping);
      integrate(p);
    }
  }

  function loop() {
    renderer.resize();
    updatePhysics();
    renderer.render(system.particles);
    ui.setModeText(modeName(state.mode));
    ui.setGestureText(gestureText(state.gesture));
    requestAnimationFrame(loop);
  }

  async function handleImageFile(file, mode) {
    const img = await loadImageFromFile(file);
    const c = imageToCanvas(img, CONFIG.MAX_IMAGE_PIXELS);
    const points = sampleImage(c, CONFIG.SAMPLE_STEP, state.config.particleCount);
    state.targets[mode] = points;
    if (state.mode === mode) system.setTargets(points);
  }

  async function loadSampleImages() {
    const sampleFiles = ['1ce144cc0753ddb0ce3adcf315e35186.jpg', '48d5672391f6b257faaf2fc950880726.jpg'];
    for (let i = 0; i < sampleFiles.length; i++) {
      try {
        const res = await fetch(`./assets/images/${sampleFiles[i]}`);
        const blob = await res.blob();
        const file = new File([blob], sampleFiles[i], { type: 'image/jpeg' });
        await handleImageFile(file, i === 0 ? MODES.IMAGE1 : MODES.IMAGE2);
      } catch (e) {
        console.warn('Failed to load sample image', sampleFiles[i], e);
      }
    }
  }

  const ui = createUI(uiContainer, {
    async onUploadImage1(file) { await handleImageFile(file, MODES.IMAGE1); },
    async onUploadImage2(file) { await handleImageFile(file, MODES.IMAGE2); },
    onParticleCountChange(count) {
      state.config.particleCount = count;
      system.resize(count);
      generateTargets();
    },
  });

  setupDragDrop(canvas, async (file) => {
    await handleImageFile(file, MODES.IMAGE1);
  });

  async function initCamera() {
    const videoElement = document.createElement('video');
    videoElement.style.display = 'none';
    document.body.appendChild(videoElement);
    const detector = createGestureDetector(videoElement, (g) => {
      state.setGesture(g);
    });
    try {
      await detector.start();
      ui.setCameraText('已启用');
    } catch (e) {
      console.warn('Camera init failed', e);
      ui.setCameraText('未启用');
    }
  }

  generateTargets();
  state.setMode(MODES.GALAXY);
  system.setTargets(state.targets.galaxy);
  initCamera();
  loop();
}

if (typeof document !== 'undefined' && document.getElementById('canvas')) {
  init();
}
