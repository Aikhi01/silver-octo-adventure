# 粒子交互宇宙继续开发 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 基于现有代码完成“七彩粒子交互宇宙”Web/H5 应用：实现图片加载、粒子系统、WebGL 渲染、MediaPipe 手势输入、UI、主循环、Canvas2D 降级和视觉增强。

**Architecture:** 状态驱动架构：MediaPipe Hands 输出手势 → state.gesture → 主循环解析为 mode → 为粒子分配目标点 → 每帧 CPU 计算吸引/阻尼/积分 → WebGL 渲染；WebGL 不可用时降级 Canvas2D。

**Tech Stack:** HTML5, CSS3, Vanilla ES Modules, WebGL, Canvas 2D, MediaPipe Hands.

---

## File Structure

```
D:/粒子交互/
├── index.html                          # 全屏 canvas + UI 容器，引入 MediaPipe
├── src/
│   ├── main.js                         # 应用启动、主循环、手势→模式映射
│   ├── config.js                       # 常量与默认配置
│   ├── state.js                        # 全局状态、模式枚举、setMode/setGesture
│   ├── webgl/
│   │   ├── renderer.js                 # WebGL 上下文、着色器、缓冲区、绘制
│   │   ├── shaders.js                  # vertex / fragment shader 源码
│   │   └── canvas2d-fallback.js        # WebGL 失败时的 2D 渲染
│   ├── particles/
│   │   ├── particle-system.js          # 粒子数组、resize、setTargets
│   │   ├── forces.js                   # computeAttraction、computeDamping、integrate
│   │   └── transitions.js              # lerp、easeOutElastic
│   ├── shapes/
│   │   ├── shape-generators.js         # heart、rose、sphere、vortex、galaxy
│   │   └── dove-path.js                # 鸽子轮廓（占位+改进）
│   ├── image/
│   │   ├── image-loader.js             # FileReader 加载、imageToCanvas、拖放
│   │   └── image-sampler.js            # 从 canvas 采样像素为粒子目标
│   ├── input/
│   │   └── gesture-detector.js         # MediaPipe Hands 包装、手指计数、握拳检测
│   └── ui/
│       ├── ui-controls.js              # 控制面板：上传、粒子数、模式/手势显示
│       └── gesture-hint.js             # 模式名称、手势文本工具函数
├── assets/
│   └── images/                         # 3 张样例图片
├── tests/
│   ├── test-runner.html                # 浏览器测试入口
│   ├── test-utils.js                   # assertEqual、assertTrue、assertApprox
│   ├── state.test.js
│   ├── shape-generators.test.js
│   ├── forces.test.js
│   ├── image-sampler.test.js
│   ├── gesture-detector.test.js
│   └── particle-system.test.js
└── docs/superpowers/
    ├── specs/2026-06-22-particle-galaxy-design.md
    └── plans/2026-06-22-particle-galaxy-plan.md
```

---

## Task 1: Image Loader

**Files:**
- Create: `D:/粒子交互/src/image/image-loader.js`
- Modify: `D:/粒子交互/tests/test-runner.html`
- Create: `D:/粒子交互/tests/image-loader.test.js`

- [ ] **Step 1: Write the failing test**

Create `tests/image-loader.test.js`:

```javascript
import { imageToCanvas, loadImageFromFile, setupDragDrop } from '../src/image/image-loader.js';
import { assertEqual, assertTrue } from './test-utils.js';

export function testImageToCanvas() {
  const img = new Image(100, 50);
  const canvas = imageToCanvas(img, 5000);
  assertEqual(canvas.width, 100, 'canvas width');
  assertEqual(canvas.height, 50, 'canvas height');
}

export function testImageToCanvasDownscale() {
  const img = new Image(200, 100);
  const canvas = imageToCanvas(img, 5000);
  assertEqual(canvas.width <= 100, true, 'width downscaled');
  assertEqual(canvas.height <= 50, true, 'height downscaled');
}
```

- [ ] **Step 2: Run test to verify it fails**

Open `tests/test-runner.html` in browser. Expected: `testImageToCanvas` FAIL — module not found.

- [ ] **Step 3: Implement minimal image-loader.js**

Create `src/image/image-loader.js`:

```javascript
export function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function imageToCanvas(img, maxPixels = 1920 * 1080) {
  const canvas = document.createElement('canvas');
  let { width, height } = img;
  const ratio = (width * height) / maxPixels;
  if (ratio > 1) {
    const scale = 1 / Math.sqrt(ratio);
    width = Math.floor(width * scale);
    height = Math.floor(height * scale);
  }
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, width, height);
  return canvas;
}

export function setupDragDrop(element, onDrop) {
  element.addEventListener('dragover', (e) => { e.preventDefault(); });
  element.addEventListener('drop', (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) onDrop(file);
  });
}
```

- [ ] **Step 4: Register tests in test-runner.html**

Append inside the module script:

```javascript
import { testImageToCanvas, testImageToCanvasDownscale } from './image-loader.test.js';
tests.push(testImageToCanvas, testImageToCanvasDownscale);
```

- [ ] **Step 5: Run tests**

Open `tests/test-runner.html`. Expected: PASS for both.

- [ ] **Step 6: Commit**

```bash
cd "D:/粒子交互"
git add src/image/image-loader.js tests/image-loader.test.js tests/test-runner.html
git commit -m "feat: add image loader with tests"
```

---

## Task 2: Particle System

**Files:**
- Create: `D:/粒子交互/src/particles/particle-system.js`
- Create: `D:/粒子交互/src/particles/transitions.js`
- Create: `D:/粒子交互/tests/particle-system.test.js`
- Modify: `D:/粒子交互/tests/test-runner.html`

- [ ] **Step 1: Write the failing test**

Create `tests/particle-system.test.js`:

```javascript
import { createParticleSystem } from '../src/particles/particle-system.js';
import { assertEqual, assertTrue, assertApprox } from './test-utils.js';

export function testCreateParticleSystem() {
  const system = createParticleSystem(100);
  assertEqual(system.particles.length, 100, 'particle count');
  assertTrue(system.particles[0].x !== undefined, 'particle has x');
}

export function testSetTargets() {
  const system = createParticleSystem(10);
  system.setTargets([{ x: 1, y: 2, z: 3, r: 0.1, g: 0.2, b: 0.3, a: 0.4 }]);
  const p = system.particles[0];
  assertEqual(p.targetX, 1, 'targetX');
  assertEqual(p.targetY, 2, 'targetY');
  assertEqual(p.targetZ, 3, 'targetZ');
  assertApprox(p.r, 0.1, 1e-6, 'r');
}

export function testResize() {
  const system = createParticleSystem(5);
  system.resize(10);
  assertEqual(system.particles.length, 10, 'resize up');
  system.resize(3);
  assertEqual(system.particles.length, 3, 'resize down');
}
```

- [ ] **Step 2: Run test to verify it fails**

Expected: FAIL — module not found.

- [ ] **Step 3: Implement transitions.js**

Create `src/particles/transitions.js`:

```javascript
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function easeOutElastic(t) {
  const c4 = (2 * Math.PI) / 3;
  return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
}
```

- [ ] **Step 4: Implement particle-system.js**

Create `src/particles/particle-system.js`:

```javascript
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
```

- [ ] **Step 5: Register tests in test-runner.html**

Append:

```javascript
import { testCreateParticleSystem, testSetTargets, testResize } from './particle-system.test.js';
tests.push(testCreateParticleSystem, testSetTargets, testResize);
```

- [ ] **Step 6: Run tests**

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
cd "D:/粒子交互"
git add src/particles/particle-system.js src/particles/transitions.js tests/particle-system.test.js tests/test-runner.html
git commit -m "feat: add particle system and transitions with tests"
```

---

## Task 3: WebGL Renderer and Shaders

**Files:**
- Create: `D:/粒子交互/src/webgl/shaders.js`
- Create: `D:/粒子交互/src/webgl/renderer.js`
- Modify: `D:/粒子交互/tests/test-runner.html`
- Create: `D:/粒子交互/tests/renderer.test.js`

- [ ] **Step 1: Write the failing test**

Create `tests/renderer.test.js`:

```javascript
import { createRenderer } from '../src/webgl/renderer.js';
import { assertTrue } from './test-utils.js';

export function testCreateRenderer() {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const renderer = createRenderer(canvas);
  assertTrue(typeof renderer.render === 'function', 'renderer has render');
  assertTrue(typeof renderer.resize === 'function', 'renderer has resize');
}
```

- [ ] **Step 2: Run test to verify it fails**

Expected: FAIL — module not found.

- [ ] **Step 3: Implement shaders.js**

Create `src/webgl/shaders.js`:

```javascript
export const VERTEX_SHADER = `
attribute vec2 a_position;
attribute float a_size;
attribute vec4 a_color;
uniform vec2 u_resolution;
uniform float u_time;
varying vec4 v_color;

void main() {
  vec2 clipSpace = ((a_position / u_resolution) * 2.0) - 1.0;
  gl_Position = vec4(clipSpace * vec2(1, -1), 0.0, 1.0);
  gl_PointSize = a_size;
  v_color = a_color;
}
`;

export const FRAGMENT_SHADER = `
precision mediump float;
varying vec4 v_color;

void main() {
  vec2 coord = gl_PointCoord - vec2(0.5);
  float dist = length(coord);
  if (dist > 0.5) discard;
  float glow = 1.0 - smoothstep(0.0, 0.5, dist);
  gl_FragColor = vec4(v_color.rgb, v_color.a * glow);
}
`;
```

- [ ] **Step 4: Implement renderer.js**

Create `src/webgl/renderer.js`:

```javascript
import { VERTEX_SHADER, FRAGMENT_SHADER } from './shaders.js';

export function createRenderer(canvas, options = {}) {
  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (!gl) throw new Error('WebGL not supported');

  function createShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader));
    }
    return shader;
  }

  const program = gl.createProgram();
  gl.attachShader(program, createShader(gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(program, createShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program));
  }

  const aPosition = gl.getAttribLocation(program, 'a_position');
  const aSize = gl.getAttribLocation(program, 'a_size');
  const aColor = gl.getAttribLocation(program, 'a_color');
  const uResolution = gl.getUniformLocation(program, 'u_resolution');

  const positionBuffer = gl.createBuffer();
  const sizeBuffer = gl.createBuffer();
  const colorBuffer = gl.createBuffer();

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  return {
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    render(particles) {
      const trail = options.trail ?? true;
      if (trail) {
        gl.clearColor(0, 0, 0, 0.15);
      } else {
        gl.clearColor(0, 0, 0, 1);
      }
      gl.clear(gl.COLOR_BUFFER_BIT);

      const positions = new Float32Array(particles.length * 2);
      const sizes = new Float32Array(particles.length);
      const colors = new Float32Array(particles.length * 4);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        positions[i * 2] = p.x + canvas.clientWidth / 2;
        positions[i * 2 + 1] = p.y + canvas.clientHeight / 2;
        sizes[i] = p.size;
        colors[i * 4] = p.r;
        colors[i * 4 + 1] = p.g;
        colors[i * 4 + 2] = p.b;
        colors[i * 4 + 3] = p.a;
      }

      gl.useProgram(program);
      gl.uniform2f(uResolution, canvas.width, canvas.height);

      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(aPosition);
      gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, sizes, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(aSize);
      gl.vertexAttribPointer(aSize, 1, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, colors, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(aColor);
      gl.vertexAttribPointer(aColor, 4, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.POINTS, 0, particles.length);
    },
  };
}
```

- [ ] **Step 5: Register tests in test-runner.html**

Append:

```javascript
import { testCreateRenderer } from './renderer.test.js';
tests.push(testCreateRenderer);
```

- [ ] **Step 6: Run tests**

Expected: PASS if WebGL available in browser.

- [ ] **Step 7: Commit**

```bash
cd "D:/粒子交互"
git add src/webgl/ tests/renderer.test.js tests/test-runner.html
git commit -m "feat: add WebGL renderer and shaders with tests"
```

---

## Task 4: Gesture Detector (MediaPipe Hands)

**Files:**
- Create: `D:/粒子交互/src/input/gesture-detector.js`
- Create: `D:/粒子交互/tests/gesture-detector.test.js`
- Modify: `D:/粒子交互/tests/test-runner.html`
- Modify: `D:/粒子交互/index.html`

- [ ] **Step 1: Write the failing test**

Create `tests/gesture-detector.test.js`:

```javascript
import { countFingers, isFist } from '../src/input/gesture-detector.js';
import { assertEqual } from './test-utils.js';

export function testCountFingersOpenHand() {
  const openHand = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }));
  // Thumb: tip x (0) < pip x (0) → false, but current impl adds 1 when tip.x < pip.x
  // All other tips y < pip y → 4
  openHand[4].x = 0.1; openHand[3].x = 0.2;
  openHand[8].y = 0.1; openHand[6].y = 0.3;
  openHand[12].y = 0.1; openHand[10].y = 0.3;
  openHand[16].y = 0.1; openHand[14].y = 0.3;
  openHand[20].y = 0.1; openHand[18].y = 0.3;
  assertEqual(countFingers(openHand), 5, 'open hand counts 5');
}

export function testIsFistFalse() {
  const flat = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }));
  assertEqual(isFist(flat), false, 'flat hand is not fist');
}
```

- [ ] **Step 2: Run test to verify it fails**

Expected: FAIL — module not found.

- [ ] **Step 3: Implement gesture-detector.js**

Create `src/input/gesture-detector.js`:

```javascript
export function countFingers(landmarks) {
  const tips = [8, 12, 16, 20];
  const pips = [6, 10, 14, 18];
  let count = 0;
  for (let i = 0; i < 4; i++) {
    if (landmarks[tips[i]].y < landmarks[pips[i]].y) count++;
  }
  if (landmarks[4].x < landmarks[3].x) count++;
  return count;
}

export function isFist(landmarks) {
  const tips = [8, 12, 16, 20];
  const mcps = [5, 9, 13, 17];
  let folded = 0;
  for (let i = 0; i < 4; i++) {
    if (landmarks[tips[i]].y > landmarks[mcps[i]].y) folded++;
  }
  return folded >= 3;
}

export function createGestureDetector(videoElement, onResult) {
  const hands = new window.Hands({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
  });
  hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });
  hands.onResults((results) => {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const lm = results.multiHandLandmarks[0];
      const indexTip = lm[8];
      const rect = videoElement.getBoundingClientRect();
      onResult({
        active: true,
        x: (indexTip.x - 0.5) * rect.width,
        y: (indexTip.y - 0.5) * rect.height,
        fingerCount: countFingers(lm),
        isFist: isFist(lm),
      });
    } else {
      onResult({ active: false });
    }
  });

  const camera = new window.Camera(videoElement, {
    onFrame: async () => { await hands.send({ image: videoElement }); },
    width: 320,
    height: 240,
  });

  return {
    async start() { await camera.start(); },
    stop() { if (camera.stop) camera.stop(); },
  };
}
```

- [ ] **Step 4: Add MediaPipe scripts to index.html**

Insert inside `<head>`:

```html
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js" crossorigin="anonymous"></script>
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/control_utils/control_utils.js" crossorigin="anonymous"></script>
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js" crossorigin="anonymous"></script>
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js" crossorigin="anonymous"></script>
```

- [ ] **Step 5: Register tests in test-runner.html**

Append:

```javascript
import { testCountFingersOpenHand, testIsFistFalse } from './gesture-detector.test.js';
tests.push(testCountFingersOpenHand, testIsFistFalse);
```

- [ ] **Step 6: Run tests**

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
cd "D:/粒子交互"
git add src/input/gesture-detector.js tests/gesture-detector.test.js tests/test-runner.html index.html
git commit -m "feat: integrate MediaPipe hand gesture detection with tests"
```

---

## Task 5: UI Controls and Gesture Hint

**Files:**
- Create: `D:/粒子交互/src/ui/ui-controls.js`
- Create: `D:/粒子交互/src/ui/gesture-hint.js`
- Create: `D:/粒子交互/tests/ui.test.js`
- Modify: `D:/粒子交互/tests/test-runner.html`

- [ ] **Step 1: Write the failing test**

Create `tests/ui.test.js`:

```javascript
import { modeName, gestureText } from '../src/ui/gesture-hint.js';
import { assertEqual } from './test-utils.js';

export function testModeName() {
  assertEqual(modeName('heart'), '心形', 'heart name');
  assertEqual(modeName('unknown'), 'unknown', 'fallback name');
}

export function testGestureText() {
  assertEqual(gestureText({ active: false }), '无', 'inactive gesture');
  assertEqual(gestureText({ active: true, isFist: true }), '握拳（全部图片）', 'fist');
  assertEqual(gestureText({ active: true, fingerCount: 2 }), '2 指', 'two fingers');
}
```

- [ ] **Step 2: Run test to verify it fails**

Expected: FAIL — module not found.

- [ ] **Step 3: Implement gesture-hint.js**

Create `src/ui/gesture-hint.js`:

```javascript
const MODE_NAMES = {
  galaxy: '银河系',
  heart: '心形',
  rose: '玫瑰花形',
  dove: '鸽子形',
  sphere: '球形',
  vortex: '漩涡形',
  image1: '图片1',
  image2: '图片2',
  all: '全部图片',
};

export function modeName(mode) {
  return MODE_NAMES[mode] || mode;
}

export function gestureText(gesture) {
  if (!gesture.active) return '无';
  if (gesture.isFist) return '握拳（全部图片）';
  return `${gesture.fingerCount} 指`;
}
```

- [ ] **Step 4: Implement ui-controls.js**

Create `src/ui/ui-controls.js`:

```javascript
export function createUI(container, options) {
  container.innerHTML = `
    <div id="controls" style="background:rgba(0,0,0,0.6);padding:10px;border-radius:8px;max-width:260px;font-size:14px;">
      <h3 style="margin:0 0 8px">粒子控制台</h3>
      <label>上传图片1: <input type="file" id="upload1" accept="image/*"></label><br><br>
      <label>上传图片2: <input type="file" id="upload2" accept="image/*"></label><br><br>
      <label>粒子数: <select id="particleCount">
        <option value="5000">5000</option>
        <option value="10000" selected>10000</option>
        <option value="15000">15000</option>
        <option value="20000">20000</option>
      </select></label><br><br>
      <div id="modeDisplay">模式: 银河系</div>
      <div id="gestureDisplay">手势: 无</div>
      <div id="cameraDisplay">摄像头: 初始化中...</div>
    </div>
  `;

  document.getElementById('upload1').addEventListener('change', (e) => options.onUploadImage1?.(e.target.files[0]));
  document.getElementById('upload2').addEventListener('change', (e) => options.onUploadImage2?.(e.target.files[0]));
  document.getElementById('particleCount').addEventListener('change', (e) => options.onParticleCountChange?.(parseInt(e.target.value, 10)));

  return {
    setModeText(text) { document.getElementById('modeDisplay').textContent = `模式: ${text}`; },
    setGestureText(text) { document.getElementById('gestureDisplay').textContent = `手势: ${text}`; },
    setCameraText(text) { document.getElementById('cameraDisplay').textContent = `摄像头: ${text}`; },
  };
}
```

- [ ] **Step 5: Register tests in test-runner.html**

Append:

```javascript
import { testModeName, testGestureText } from './ui.test.js';
tests.push(testModeName, testGestureText);
```

- [ ] **Step 6: Run tests**

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
cd "D:/粒子交互"
git add src/ui/ tests/ui.test.js tests/test-runner.html
git commit -m "feat: add UI controls and gesture hint helpers with tests"
```

---

## Task 6: Canvas2D Fallback

**Files:**
- Create: `D:/粒子交互/src/webgl/canvas2d-fallback.js`
- Create: `D:/粒子交互/tests/canvas2d-fallback.test.js`
- Modify: `D:/粒子交互/tests/test-runner.html`

- [ ] **Step 1: Write the failing test**

Create `tests/canvas2d-fallback.test.js`:

```javascript
import { createCanvas2DFallback } from '../src/webgl/canvas2d-fallback.js';
import { assertTrue } from './test-utils.js';

export function testCreateFallback() {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const fallback = createCanvas2DFallback(canvas);
  assertTrue(typeof fallback.render === 'function', 'fallback has render');
  assertTrue(typeof fallback.resize === 'function', 'fallback has resize');
}
```

- [ ] **Step 2: Run test to verify it fails**

Expected: FAIL — module not found.

- [ ] **Step 3: Implement canvas2d-fallback.js**

Create `src/webgl/canvas2d-fallback.js`:

```javascript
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
```

- [ ] **Step 4: Register tests in test-runner.html**

Append:

```javascript
import { testCreateFallback } from './canvas2d-fallback.test.js';
tests.push(testCreateFallback);
```

- [ ] **Step 5: Run tests**

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
cd "D:/粒子交互"
git add src/webgl/canvas2d-fallback.js tests/canvas2d-fallback.test.js tests/test-runner.html
git commit -m "feat: add Canvas2D fallback with tests"
```

---

## Task 7: Main Application Loop

**Files:**
- Create: `D:/粒子交互/src/main.js`
- Modify: `D:/粒子交互/index.html`
- Modify: `D:/粒子交互/tests/test-runner.html`
- Create: `D:/粒子交互/tests/main.test.js`

- [ ] **Step 1: Write the failing test**

Create `tests/main.test.js`:

```javascript
import { applyModeFromGesture } from '../src/main.js';
import { MODES } from '../src/state.js';
import { assertEqual } from './test-utils.js';

export function testApplyModeFromGesture() {
  assertEqual(applyModeFromGesture({ active: true, isFist: true }), MODES.ALL, 'fist -> all');
  assertEqual(applyModeFromGesture({ active: true, fingerCount: 1 }), MODES.HEART, '1 finger -> heart');
  assertEqual(applyModeFromGesture({ active: true, fingerCount: 5 }), MODES.IMAGE2, '5 fingers -> image2');
  assertEqual(applyModeFromGesture({ active: false }), null, 'inactive -> no change');
}
```

- [ ] **Step 2: Run test to verify it fails**

Expected: FAIL — module not found or `applyModeFromGesture` not exported.

- [ ] **Step 3: Implement main.js**

Create `src/main.js`:

```javascript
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
```

- [ ] **Step 4: Register tests in test-runner.html**

Append:

```javascript
import { testApplyModeFromGesture } from './main.test.js';
tests.push(testApplyModeFromGesture);
```

- [ ] **Step 5: Copy sample images to assets**

```bash
cd "D:/粒子交互"
mkdir -p assets/images
cp "1ce144cc0753ddb0ce3adcf315e35186.jpg" assets/images/
cp "48d5672391f6b257faaf2fc950880726.jpg" assets/images/
cp "7d34200d57b048f75bc4bc6aa04a13d9.jpg" assets/images/
```

- [ ] **Step 6: Run tests**

Open `tests/test-runner.html`. Expected: PASS.

- [ ] **Step 7: Manual sanity check**

```bash
cd "D:/粒子交互"
python -m http.server 8080
```

Open `http://localhost:8080` and `http://localhost:8080/tests/test-runner.html`. Verify:
- Page loads without console errors.
- Galaxy renders.
- Test runner shows all PASS.

- [ ] **Step 8: Commit**

```bash
cd "D:/粒子交互"
git add src/main.js tests/main.test.js tests/test-runner.html assets/images/ index.html
git commit -m "feat: wire up main application loop with samples and tests"
```

---

## Task 8: Dove Shape Improvement

**Files:**
- Modify: `D:/粒子交互/src/shapes/dove-path.js`
- Modify: `D:/粒子交互/tests/shape-generators.test.js`
- Modify: `D:/粒子交互/tests/test-runner.html`

- [ ] **Step 1: Write the failing test**

Append to `tests/shape-generators.test.js`:

```javascript
import { generateDove } from '../src/shapes/dove-path.js';

export function testGenerateDove() {
  const points = generateDove(100);
  assertEqual(points.length, 100, 'dove point count');
}
```

- [ ] **Step 2: Run test to verify it fails**

Expected: FAIL — `generateDove` not found.

- [ ] **Step 3: Implement dove-path.js**

Replace contents of `src/shapes/dove-path.js`:

```javascript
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
```

- [ ] **Step 4: Register test in test-runner.html**

Append:

```javascript
import { testGenerateDove } from './shape-generators.test.js';
tests.push(testGenerateDove);
```

If `shape-generators.test.js` already exports the new test and is imported, only ensure the new test is included.

- [ ] **Step 5: Run tests**

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
cd "D:/粒子交互"
git add src/shapes/dove-path.js tests/shape-generators.test.js tests/test-runner.html
git commit -m "refactor: improve dove shape silhouette with tests"
```

---

## Task 9: Visual Polish and Trails

**Files:**
- Modify: `D:/粒子交互/src/webgl/shaders.js`
- Modify: `D:/粒子交互/src/webgl/renderer.js`
- Modify: `D:/粒子交互/tests/test-runner.html`
- Modify: `D:/粒子交互/tests/renderer.test.js`

- [ ] **Step 1: Update renderer test**

Append to `tests/renderer.test.js`:

```javascript
export function testRendererTrailOption() {
  const canvas = document.createElement('canvas');
  const renderer = createRenderer(canvas, { trail: true });
  assertTrue(typeof renderer.render === 'function', 'renderer supports trail option');
}
```

- [ ] **Step 2: Run test to verify it fails**

Expected: PASS already — but behavior is untested; keep test as smoke test.

- [ ] **Step 3: Enhance fragment shader**

Replace `src/webgl/shaders.js` `FRAGMENT_SHADER`:

```glsl
precision mediump float;
varying vec4 v_color;

void main() {
  vec2 coord = gl_PointCoord - vec2(0.5);
  float dist = length(coord);
  if (dist > 0.5) discard;
  float core = 1.0 - smoothstep(0.0, 0.2, dist);
  float glow = 1.0 - smoothstep(0.2, 0.5, dist);
  float alpha = core * 0.9 + glow * 0.4;
  gl_FragColor = vec4(v_color.rgb * (core + glow), v_color.a * alpha);
}
```

- [ ] **Step 4: Ensure renderer supports trail option**

`renderer.js` already passes `options.trail ?? true` to clear color logic. Verify the option is accepted in `createRenderer(canvas, options = {})` signature.

- [ ] **Step 5: Register and run tests**

Ensure `testRendererTrailOption` is included. Run `tests/test-runner.html`. Expected: PASS.

- [ ] **Step 6: Commit**

```bash
cd "D:/粒子交互"
git add src/webgl/shaders.js src/webgl/renderer.js tests/renderer.test.js tests/test-runner.html
git commit -m "feat: enhance particle glow and motion trails"
```

---

## Task 10: Final Integration and Verification

**Files:**
- Modify: all as needed

- [ ] **Step 1: Run all tests**

Open `http://localhost:8080/tests/test-runner.html` (server from Task 7). Expected: ALL PASS.

- [ ] **Step 2: Manual test checklist**

- [ ] Galaxy particles render without errors.
- [ ] 1/2/3/4/5 finger gestures switch modes correctly (requires camera).
- [ ] Fist gesture switches to ALL mode.
- [ ] Image upload creates particle reconstruction.
- [ ] Particle count select updates in real-time.
- [ ] Frame rate stays above 50fps on target device.
- [ ] No console errors.

- [ ] **Step 3: Fix any issues found and commit**

For each fix:

```bash
cd "D:/粒子交互"
git add <files>
git commit -m "fix: <description>"
```

- [ ] **Step 4: Final commit**

```bash
cd "D:/粒子交互"
git add -A
git commit -m "feat: complete particle galaxy interactive application"
```

---

## Self-Review

### Spec Coverage

| Spec Requirement | Implementing Task |
|------------------|-------------------|
| 图片加载器 | Task 1 |
| 粒子系统 | Task 2 |
| WebGL 渲染 | Task 3 |
| MediaPipe 手势 | Task 4 |
| UI 控制与提示 | Task 5 |
| Canvas2D 降级 | Task 6 |
| 主循环与样例集成 | Task 7 |
| 鸽子形状优化 | Task 8 |
| 拖尾光效 | Task 9 |
| 最终测试验证 | Task 10 |

### Placeholder Scan

- 无 TBD/TODO。
- 每个任务包含完整代码、命令和预期输出。
- 每个模块先测试后实现。

### Type Consistency

- `state.setMode(mode)` 在 `main.js` 中调用，`applyModeFromGesture` 返回有效模式或 `null`。
- `createRenderer(canvas, options)` 签名在 Task 3 和 Task 9 一致。
- `gesture-detector` 输出 `{ active, x, y, fingerCount, isFist }`，与 `state.setGesture` 兼容。

### Known Gap

- `transitions.js` 中的 `easeOutElastic` 当前未在力计算中使用。如需要基于目标点的缓动过渡，可在后续迭代中将 `system.setTargets` 改进为渐变插值，但不影响当前计划的可运行版本。
