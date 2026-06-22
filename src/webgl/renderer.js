import { VERTEX_SHADER, FRAGMENT_SHADER } from './shaders.js';

export function createRenderer(canvas, options = {}) {
  if (!canvas) throw new TypeError('Expected canvas element');
  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (!gl) throw new Error('WebGL not supported');

  function createShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const kind = type === gl.VERTEX_SHADER ? 'Vertex' : 'Fragment';
      throw new Error(`${kind} shader compilation failed: ${gl.getShaderInfoLog(shader)}`);
    }
    return shader;
  }

  const program = gl.createProgram();
  gl.attachShader(program, createShader(gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(program, createShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Program link failed: ${gl.getProgramInfoLog(program)}`);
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

  let maxCount = 0;
  let positions, sizes, colors;

  return {
    resize() {
      if (canvas.clientWidth === 0 || canvas.clientHeight === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    render(particles) {
      if (!particles || !Array.isArray(particles)) {
        throw new TypeError('Expected array of particles');
      }
      const trail = options.trail ?? false;
      if (trail) {
        gl.clearColor(0, 0, 0, 0.15);
      } else {
        gl.clearColor(0, 0, 0, 1);
      }
      gl.clear(gl.COLOR_BUFFER_BIT);

      const count = particles.length;
      if (count > maxCount) {
        maxCount = Math.max(1, 1 << (32 - Math.clz32(count - 1)));
        positions = new Float32Array(maxCount * 2);
        sizes = new Float32Array(maxCount);
        colors = new Float32Array(maxCount * 4);
      }

      for (let i = 0; i < count; i++) {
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
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, positions.subarray(0, count * 2));
      gl.enableVertexAttribArray(aPosition);
      gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, sizes.subarray(0, count));
      gl.enableVertexAttribArray(aSize);
      gl.vertexAttribPointer(aSize, 1, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, colors.subarray(0, count * 4));
      gl.enableVertexAttribArray(aColor);
      gl.vertexAttribPointer(aColor, 4, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.POINTS, 0, count);
    },
  };
}
