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
